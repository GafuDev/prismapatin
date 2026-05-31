/**
 * gamification-actions.ts
 *
 * DOBLE MOTOR DE GAMIFICACIÓN — Prisma Patín
 *
 * MOTOR 1 — MANUAL (Coach):
 *   El coach asigna puntos manualmente para reconocer lo intangible:
 *   esfuerzo, actitud, compañerismo, constancia.
 *   → assignManualPoints()
 *
 * MOTOR 2 — AUTOMÁTICO (Sistema):
 *   El sistema otorga puntos cuando la patinadora completa hitos técnicos:
 *   completar una habilidad, completar un nivel.
 *   → awardSystemPoints()
 *
 * FLUJO UNIFICADO:
 *   Cualquier evento de puntos pasa por PointLog.
 *   El score total = suma de todos los PointLog del miembro.
 *   Después de cada suma, se evalúan los badges automáticos.
 *
 * REGLAS DE BADGES AUTOMÁTICOS:
 *   100 pts  → "Constante"
 *   500 pts  → "Dedicada"
 *   1000 pts → "Imparable"
 */
"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";

// Umbrales de puntos para badges automáticas del sistema
const BADGE_THRESHOLDS = [
  { points: 100, name: "Constante", icon: "🔥" },
  { points: 500, name: "Dedicada", icon: "💪" },
  { points: 1000, name: "Imparable", icon: "🏆" }
] as const;

// Helper: obtiene o crea automáticamente una badge del sistema por nombre.
async function getOrCreateSystemBadge(tenantId: string, name: string, icon: string) {
  const existing = await prisma.badge.findFirst({ where: { tenantId, name } });
  if (existing) return existing;
  return prisma.badge.create({
    data: {
      tenantId,
      name,
      icon,
      description: `Badge automática del sistema: ${name}`,
      category: "SYSTEM"
    }
  });
}

// Motor 2 en acción: verifica si el score total del miembro ha cruzado algún umbral
async function checkAndAwardAutoBadges(memberId: string, tenantId: string, newTotalScore: number) {
  for (const threshold of BADGE_THRESHOLDS) {
    if (newTotalScore >= threshold.points) {
      const badge = await getOrCreateSystemBadge(tenantId, threshold.name, threshold.icon);
      await prisma.memberBadge.upsert({
        where: { memberId_badgeId: { memberId, badgeId: badge.id } },
        update: {},
        create: { memberId, badgeId: badge.id }
      });
      logger.info("Badge automática otorgada", {
        memberId,
        badge: threshold.name,
        score: newTotalScore
      });
    }
  }
}

// Validación Zod para la asignación de puntos
const assignPointsSchema = z.object({
  memberId: z.string().min(1),
  points: z.number().int().min(1).max(10000),
  reason: z.string().min(2).max(200)
});

/**
 * assignManualPoints — MOTOR 1 (Coach)
 */
export async function assignManualPoints(memberId: string, points: number, reason: string) {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    // Solo roles autorizados pueden dar puntos
    if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
      return { success: false, error: "FORBIDDEN", data: null };
    }

    // Validación estricta de los datos de entrada
    const parsed = assignPointsSchema.safeParse({ memberId, points, reason });
    if (!parsed.success) {
      return { success: false, error: "BAD_REQUEST", data: null };
    }

    // Verificamos que el miembro pertenece al mismo tenant (seguridad multi-tenant)
    const member = await prisma.member.findFirst({
      where: { id: memberId, tenantId: session.user.tenantId }
    });
    if (!member) {
      return { success: false, error: "NOT_FOUND", data: null };
    }

    // Registramos el evento en PointLog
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

    // Calculamos el nuevo score total
    const aggregate = await prisma.pointLog.aggregate({
      where: { memberId, tenantId: session.user.tenantId },
      _sum: { points: true }
    });
    const newTotal = aggregate._sum.points ?? 0;

    // Motor 2: verificamos si se ganó alguna badge
    await checkAndAwardAutoBadges(memberId, session.user.tenantId, newTotal);

    logger.info("Puntos asignados", { memberId, points, reason, assignedBy: session.user.id });

    // Invalidamos el caché de las páginas que muestran el score/perfil
    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/members");

    return { success: true, error: null, data: { newTotal } };
  } catch (error) {
    logger.error("[assignManualPoints] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}

/**
 * awardSystemPoints — MOTOR 2 (Sistema)
 */
export async function awardSystemPoints(
  memberId: string,
  tenantId: string,
  points: number,
  reason: string
) {
  try {
    // Registramos el evento de sistema en PointLog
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

    // Calculamos el nuevo total y evaluamos badges
    const aggregate = await prisma.pointLog.aggregate({
      where: { memberId, tenantId },
      _sum: { points: true }
    });
    const newTotal = aggregate._sum.points ?? 0;

    await checkAndAwardAutoBadges(memberId, tenantId, newTotal);

    logger.info("Puntos del sistema otorgados", { memberId, points, reason });

    revalidatePath("/dashboard/profile");

    return { success: true, error: null, data: { newTotal } };
  } catch (error) {
    logger.error("[awardSystemPoints] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}

/**
 * getMemberAchievements
 */
export async function getMemberAchievements(memberId: string) {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    const [badges, titles, frames] = await Promise.all([
      prisma.memberBadge.findMany({ where: { memberId }, include: { badge: true } }),
      prisma.memberTitle.findMany({ where: { memberId }, include: { title: true } }),
      prisma.memberFrame.findMany({ where: { memberId }, include: { frame: true } })
    ]);

    return { success: true, error: null, data: { badges, titles, frames } };
  } catch (error) {
    logger.error("[getMemberAchievements] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}

/**
 * awardBadge
 */
export async function awardBadge(memberId: string, badgeId: string) {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    if (!["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")) {
      return { success: false, error: "FORBIDDEN", data: null };
    }

    await prisma.memberBadge.upsert({
      where: { memberId_badgeId: { memberId, badgeId } },
      update: {},
      create: { memberId, badgeId }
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

/**
 * setActiveTitle
 */
export async function setActiveTitle(memberId: string, titleId: string, active: boolean) {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    if (active) {
      await prisma.memberTitle.updateMany({ where: { memberId }, data: { isActive: false } });
    }
    await prisma.memberTitle.update({
      where: { memberId_titleId: { memberId, titleId } },
      data: { isActive: active }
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

/**
 * getAvailableAchievements
 */
export async function getAvailableAchievements() {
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
