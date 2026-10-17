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

const assignPointsSchema = z.object({
  memberId: z.string().min(1),
  points: z.number().int().min(1).max(10000),
  reason: z.string().min(2).max(200)
});

/**
 * assignManualPoints
 *
 * Registra XP entregada por un coach y luego evalua badges automaticas.
 */
export async function assignManualPoints(memberId: string, points: number, reason: string) {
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

    return { success: true, error: null, data: { newTotal: badgeResult.totalXp } };
  } catch (error) {
    logger.error("[assignManualPoints] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}

/**
 * awardSystemPoints
 *
 * Registra XP entregada por el sistema y luego evalua badges automaticas.
 */
export async function awardSystemPoints(
  memberId: string,
  tenantId: string,
  points: number,
  reason: string
) {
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

    logger.info("Puntos del sistema otorgados", {
      memberId,
      points,
      reason,
      badgesAwarded: badgeResult.awarded,
      titlesUnlocked: titleResult.unlocked,
      streakRewards: streakResult.rewarded
    });

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/progress");

    return { success: true, error: null, data: { newTotal: badgeResult.totalXp } };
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
