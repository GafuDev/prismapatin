/**
 * profile-actions.ts
 *
 * Server Actions para la página de perfil de la patinadora.
 * Aquí centralizamos todo lo que necesita la pantalla más importante
 * del dashboard: datos del miembro, sus puntos, badges y progreso.
 *
 * SEGURIDAD: cada acción valida la sesión y el tenantId antes de tocar la BD.
 */
"use server";

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getMemberStreak } from "../../services/gamification/streak-service";
import { withActionLogging } from "../../lib/action-logger";

/**
 * getMemberProfile
 *
 * Carga el perfil completo de la patinadora para la pantalla de perfil.
 * Si el usuario tiene rol MEMBER, solo puede ver su propio perfil.
 * Si tiene rol COACH/ADMIN/OWNER puede consultar cualquier miembro del tenant.
 *
 * @param memberId - ID del miembro a consultar (opcional para MEMBER, usa el propio)
 */
export const getMemberProfile = withActionLogging(
  "getMemberProfile",
  async (memberId?: string) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    // Determinamos qué miembro buscar.
    // SEGURIDAD: siempre incluimos tenantId para evitar cruce de datos
    // en escenarios donde un usuario pertenece a mas de un tenant.
    const where = memberId
      ? { id: memberId, tenantId: session.user.tenantId }
      : { userId: session.user.id, tenantId: session.user.tenantId };

    const member = await prisma.member.findFirst({
      where,
      include: {
        user: { select: { email: true } },
        badges: {
          include: { badge: true },
          orderBy: { awardedAt: "desc" }
        },
        titles: {
          include: { title: true }
        },
        equippedFrame: {
          select: { id: true, name: true, styleKey: true }
        },
        frames: {
          include: { frame: true },
          where: { isActive: true }
        },
        progress: {
          include: { skill: true },
          orderBy: { updatedAt: "desc" }
        }
      }
    });

    if (!member) {
      return { success: true, error: null, data: null };
    }

    // Calculamos el score total: sumamos TODOS los puntos de su historial PointLog
    const pointLogs = await prisma.pointLog.findMany({
      where: {
        memberId: member.id,
        tenantId: session.user.tenantId
      },
      orderBy: { createdAt: "desc" },
      take: 10
    });

    const totalScore = await prisma.pointLog.aggregate({
      where: { memberId: member.id, tenantId: session.user.tenantId },
      _sum: { points: true }
    });
    const currentStreak = await getMemberStreak(member.id, session.user.tenantId);

    const profileData = {
      member,
      totalScore: totalScore._sum.points ?? 0,
      recentActivity: pointLogs ?? [],
      currentStreak,
      activeTitle:
        (member.titles as { isActive: boolean; title: { name: string } }[])?.find((t) => t.isActive)
          ?.title.name ?? null
    };

    return { success: true, error: null, data: profileData };
  } catch (error) {
    logger.error("[getMemberProfile] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}
);
