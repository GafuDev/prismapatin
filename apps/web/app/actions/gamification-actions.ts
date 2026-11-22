/**
 * gamification-actions.ts
 *
 * Doble motor de gamificacion de Prisma Patin.
 *
 * MOTOR 1 - MANUAL:
 * El coach asigna puntos para reconocer esfuerzo, actitud y companerismo.
 *
 * MOTOR 2 - AUTOMATICO:
 * El sistema otorga puntos cuando una patinadora completa hitos tecnicos.
 *
 * Cualquier evento suma PointLog. Despues de sumar XP, el badge engine
 * evalua si corresponde entregar badges oficiales.
 *
 * SEGURIDAD (remediacion Oct 2026):
 * - getMemberAchievements: valida ownership del memberId contra session.tenantId.
 * - awardBadge: verifica que badgeId pertenezca al tenant antes del upsert.
 * - setActiveTitle: verifica que titleId pertenezca al tenant antes de mutar.
 *
 * OBSERVABILIDAD (Fase 2):
 * Todas las actions están envueltas con withActionLogging para propagar
 * correlationId y registrar duración en cada llamada.
 *
 * MURO DE LOGROS (Fase 7):
 * awardSystemPoints publica hitos BADGE_UNLOCKED en AchievementPost.
 * `badgeResult.awarded` contiene NOMBRES (no IDs), por lo que el lookup
 * se hace por `name` + `tenantId` y no por `id`.
 */
"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { evaluateAndAwardBadges } from "../../services/gamification/badge-engine";
import { evaluateAndAwardTitles } from "../../services/gamification/title-engine";
import { evaluateAndAwardStreak } from "../../services/gamification/streak-service";
import { calculateLevelProgress } from "../../services/gamification/level-service";
import { emitIfMilestone } from "../../services/gamification/feed-service";
import { withActionLogging } from "../../lib/action-logger";
import { sendPushToMember } from "../../lib/push";
import { enqueueCelebration } from "../../lib/celebration-queue";
import { unlockEligibleFrames } from "../../services/gamification/frame-service";

// ─── Schemas Zod ────────────────────────────────────────────────────────────

const assignPointsSchema = z.object({
  memberId: z.string().min(1),
  points: z.number().int().min(1).max(10000),
  reason: z.string().min(2).max(200)
});

/** Valida IDs de entidad (cuid o uuid, longitud razonable) */
const idSchema = z.string().min(1).max(64);

const memberAchievementsSchema = z.object({ memberId: idSchema });

const awardBadgeSchema = z.object({
  memberId: idSchema,
  badgeId: idSchema
});

const setActiveTitleSchema = z.object({
  memberId: idSchema,
  titleId: idSchema,
  active: z.boolean()
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Verifica que `memberId` pertenezca al `tenantId` de la sesion.
 * Retorna el Member si existe, null si no es del tenant.
 */
async function assertMemberOwnership(memberId: string, tenantId: string) {
  return prisma.member.findFirst({ where: { id: memberId, tenantId }, select: { id: true } });
}

// ─── Actions ─────────────────────────────────────────────────────────────────

/**
 * assignManualPoints
 *
 * Registra XP entregada por un coach y luego evalua badges automaticas.
 */
export const assignManualPoints = withActionLogging(
  "assignManualPoints",
  async (memberId: string, points: number, reason: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      const parsed = assignPointsSchema.safeParse({ memberId, points, reason });
      if (!parsed.success) {
        return { success: false, error: "BAD_REQUEST", data: null };
      }

      const member = await prisma.member.findFirst({
        where: { id: memberId, tenantId: session.user.tenantId }
      });
      if (!member) {
        return { success: false, error: "NOT_FOUND", data: null };
      }

      await prisma.pointLog.create({
        data: {
          memberId,
          tenantId: session.user.tenantId,
          points,
          reason,
          type: "manual",
          createdById: session.user.id
        }
      });

      const streakResult = await evaluateAndAwardStreak(memberId, session.user.tenantId);
      const [badgeResult, titleResult] = await Promise.all([
        evaluateAndAwardBadges(memberId, session.user.tenantId),
        evaluateAndAwardTitles(memberId, session.user.tenantId)
      ]);

      const prevPoints = badgeResult.totalXp - points;
      const oldLevel = calculateLevelProgress(prevPoints).currentLevel;
      const newLevel = calculateLevelProgress(badgeResult.totalXp).currentLevel;
      const isLevelUp = newLevel > oldLevel;
      const unlockedFrames = await unlockEligibleFrames(
        memberId,
        newLevel,
        badgeResult.awarded
      ).catch(() => []);

      if (
        isLevelUp ||
        badgeResult.awarded.length > 0 ||
        streakResult.rewarded.length > 0 ||
        unlockedFrames.length > 0
      ) {
        await enqueueCelebration(memberId, {
          levelUp: isLevelUp ? newLevel : undefined,
          badges: badgeResult.awarded,
          streak: streakResult.rewarded.length > 0,
          frames: unlockedFrames.length > 0 ? unlockedFrames : undefined,
        }).catch(() => {});
      }

      if (isLevelUp) {
        await emitIfMilestone(memberId, {
          type: "LEVEL_UP",
          title: `¡Nivel ${newLevel} alcanzado!`,
          subtitle: `Has ascendido al nivel ${newLevel}. ¡Sigue entrenando!`,
          icon: "⭐",
        }).catch(() => {});
      }

      logger.info("Puntos asignados", {
        memberId,
        points,
        reason,
        assignedBy: session.user.id,
        badgesAwarded: badgeResult.awarded,
        titlesUnlocked: titleResult.unlocked,
        streakRewards: streakResult.rewarded
      });

      revalidatePath("/dashboard/profile");
      revalidatePath("/dashboard/members");
      revalidatePath("/dashboard/progress");
      revalidatePath("/dashboard/feed");

      return { success: true, error: null, data: { newTotal: badgeResult.totalXp } };
    } catch (error) {
      logger.error("[assignManualPoints] Error", {
        error: error instanceof Error ? error.message : String(error)
      });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

async function sendGamificationPush(
  memberId: string,
  badges: Array<string | { name: string }>,
  titles: Array<string | { name: string }>
) {
  if (badges.length > 0) {
    const name = typeof badges[0] === "string" ? badges[0] : badges[0]?.name;
    await sendPushToMember(memberId, {
      title: "¡Nueva insignia!",
      body: `Desbloqueaste "${name}"`,
      url: "/dashboard/profile",
      tag: "badge-unlocked",
    }).catch(() => {});
  }
  if (titles.length > 0) {
    const name = typeof titles[0] === "string" ? titles[0] : titles[0]?.name;
    await sendPushToMember(memberId, {
      title: "¡Nuevo título!",
      body: `Ahora eres "${name}"`,
      url: "/dashboard/profile",
      tag: "title-unlocked",
    }).catch(() => {});
  }
}

/**
 * awardSystemPoints
 *
 * Registra XP entregada por el sistema y luego evalua badges automaticas.
 */
export const awardSystemPoints = withActionLogging(
  "awardSystemPoints",
  async (memberId: string, tenantId: string, points: number, reason: string) => {
    try {
      await prisma.pointLog.create({
        data: {
          memberId,
          tenantId,
          points,
          reason,
          type: "system",
          createdById: null
        }
      });

      const streakResult = await evaluateAndAwardStreak(memberId, tenantId);
      const [badgeResult, titleResult] = await Promise.all([
        evaluateAndAwardBadges(memberId, tenantId),
        evaluateAndAwardTitles(memberId, tenantId)
      ]);

      const prevPoints = badgeResult.totalXp - points;
      const oldLevel = calculateLevelProgress(prevPoints).currentLevel;
      const newLevel = calculateLevelProgress(badgeResult.totalXp).currentLevel;
      const isLevelUp = newLevel > oldLevel;
      const unlockedFrames = await unlockEligibleFrames(
        memberId,
        newLevel,
        badgeResult.awarded
      ).catch(() => []);

      if (
        isLevelUp ||
        badgeResult.awarded.length > 0 ||
        streakResult.rewarded.length > 0 ||
        unlockedFrames.length > 0
      ) {
        await enqueueCelebration(memberId, {
          levelUp: isLevelUp ? newLevel : undefined,
          badges: badgeResult.awarded,
          streak: streakResult.rewarded.length > 0,
          frames: unlockedFrames.length > 0 ? unlockedFrames : undefined,
        }).catch(() => {});
      }

      logger.info("Puntos del sistema otorgados", {
        memberId,
        points,
        reason,
        badgesAwarded: badgeResult.awarded,
        titlesUnlocked: titleResult.unlocked,
        streakRewards: streakResult.rewarded
      });

      // Publicar hitos en el muro de logros sin modificar los engines.
      // `badgeResult.awarded` son NOMBRES (string[]), no IDs: filtramos por name + tenantId.

      // NUEVO: publicar LEVEL_UP cuando el miembro sube de nivel
      if (isLevelUp) {
        await emitIfMilestone(memberId, {
          type: "LEVEL_UP",
          title: `¡Nivel ${newLevel} alcanzado!`,
          subtitle: `Has ascendido al nivel ${newLevel}. ¡Sigue entrenando!`,
          icon: "⭐",
        }).catch(() => {});
      }

      // EXISTENTE: publicar badges desbloqueados
      if (badgeResult.awarded.length > 0) {
        const badgeObjects = await prisma.badge.findMany({
          where: {
            tenantId,
            name: { in: badgeResult.awarded }
          },
          select: { name: true, icon: true, description: true }
        });

        for (const badgeObj of badgeObjects) {
          await emitIfMilestone(memberId, {
            type: "BADGE_UNLOCKED",
            badgeId: badgeObj.name, // feed-service hará .toLowerCase() + normalize()
            title: `¡Nueva Insignia: ${badgeObj.name}!`,
            subtitle: badgeObj.description || undefined,
            icon: badgeObj.icon || "🏅"
          }).catch(() => {});
        }
      }

      await sendGamificationPush(memberId, badgeResult.awarded, titleResult.unlocked);

      revalidatePath("/dashboard/profile");
      revalidatePath("/dashboard/progress");
      revalidatePath("/dashboard/feed");

      return { success: true, error: null, data: { newTotal: badgeResult.totalXp } };
    } catch (error) {
      logger.error("[awardSystemPoints] Error", {
        error: error instanceof Error ? error.message : String(error)
      });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * getMemberAchievements
 *
 * SEGURIDAD: verifica que memberId pertenezca al tenant de la sesion
 * antes de exponer badges, titulos y marcos del miembro.
 */
export const getMemberAchievements = withActionLogging(
  "getMemberAchievements",
  async (memberId: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      // Validar input
      const parsed = memberAchievementsSchema.safeParse({ memberId });
      if (!parsed.success) {
        return { success: false, error: "BAD_REQUEST", data: null };
      }

      // Verificar que el miembro pertenezca al tenant activo
      const member = await assertMemberOwnership(parsed.data.memberId, session.user.tenantId);
      if (!member) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      const [badges, titles, frames] = await Promise.all([
        prisma.memberBadge.findMany({ where: { memberId: member.id }, include: { badge: true } }),
        prisma.memberTitle.findMany({ where: { memberId: member.id }, include: { title: true } }),
        prisma.memberFrame.findMany({ where: { memberId: member.id }, include: { frame: true } })
      ]);

      return { success: true, error: null, data: { badges, titles, frames } };
    } catch (error) {
      logger.error("[getMemberAchievements] Error", {
        error: error instanceof Error ? error.message : String(error)
      });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * awardBadge
 *
 * SEGURIDAD: verifica que badgeId pertenezca al tenant de la sesion
 * y que memberId sea del mismo tenant antes de ejecutar el upsert.
 */
export const awardBadge = withActionLogging(
  "awardBadge",
  async (memberId: string, badgeId: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      if (!["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      // Validar inputs
      const parsed = awardBadgeSchema.safeParse({ memberId, badgeId });
      if (!parsed.success) {
        return { success: false, error: "BAD_REQUEST", data: null };
      }

      // Verificar ownership: badge debe pertenecer al tenant activo
      const badge = await prisma.badge.findFirst({
        where: { id: parsed.data.badgeId, tenantId: session.user.tenantId },
        select: { id: true }
      });
      if (!badge) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      // Verificar ownership: miembro debe pertenecer al tenant activo
      const member = await assertMemberOwnership(parsed.data.memberId, session.user.tenantId);
      if (!member) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      await prisma.memberBadge.upsert({
        where: { memberId_badgeId: { memberId: member.id, badgeId: badge.id } },
        update: {},
        create: { memberId: member.id, badgeId: badge.id }
      });

      logger.info("Badge otorgada manualmente", { memberId, badgeId });
      revalidatePath("/dashboard/profile");
      revalidatePath("/dashboard/members");
      return { success: true, error: null, data: null };
    } catch (error) {
      logger.error("[awardBadge] Error", {
        error: error instanceof Error ? error.message : String(error)
      });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * setActiveTitle
 *
 * SEGURIDAD: verifica que titleId pertenezca al tenant de la sesion
 * antes de ejecutar updateMany / update.
 */
export const setActiveTitle = withActionLogging(
  "setActiveTitle",
  async (memberId: string, titleId: string, active: boolean) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      // Validar inputs
      const parsed = setActiveTitleSchema.safeParse({ memberId, titleId, active });
      if (!parsed.success) {
        return { success: false, error: "BAD_REQUEST", data: null };
      }

      // Verificar ownership: titulo debe pertenecer al tenant activo
      const title = await prisma.title.findFirst({
        where: { id: parsed.data.titleId, tenantId: session.user.tenantId },
        select: { id: true }
      });
      if (!title) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      // Verificar ownership: miembro debe pertenecer al tenant activo
      const member = await assertMemberOwnership(parsed.data.memberId, session.user.tenantId);
      if (!member) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      if (parsed.data.active) {
        await prisma.memberTitle.updateMany({ where: { memberId: member.id }, data: { isActive: false } });
      }
      await prisma.memberTitle.update({
        where: { memberId_titleId: { memberId: member.id, titleId: title.id } },
        data: { isActive: parsed.data.active }
      });
      revalidatePath("/dashboard/settings");
      return { success: true, error: null, data: null };
    } catch (error) {
      logger.error("[setActiveTitle] Error", {
        error: error instanceof Error ? error.message : String(error)
      });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * getAvailableAchievements
 */
export const getAvailableAchievements = withActionLogging(
  "getAvailableAchievements",
  async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const [badges, titles, frames] = await Promise.all([
        prisma.badge.findMany({ where: { tenantId: session.user.tenantId } }),
        prisma.title.findMany({ where: { tenantId: session.user.tenantId } }),
        prisma.frame.findMany({ where: { tenantId: session.user.tenantId } })
      ]);

      return { success: true, error: null, data: { badges, titles, frames } };
    } catch (error) {
      logger.error("[getAvailableAchievements] Error", {
        error: error instanceof Error ? error.message : String(error)
      });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);