/**
 * progress-actions.ts
 *
 * Server Actions para el sistema de progreso técnico.
 *
 * INTEGRACIÓN CON GAMIFICACIÓN (FASE 3):
 * Cuando un coach actualiza el puntaje de una habilidad, este módulo
 * evalúa automáticamente dos eventos:
 *
 *   1. Skill completada (score = 100):
 *      → Motor 2 otorga 50 puntos del sistema: "Habilidad completada"
 *
 *   2. Nivel completo (todas las skills del nivel en 100):
 *      → Motor 2 otorga 200 puntos + badge de nivel automática
 *
 * Esto cierra el ciclo de la gamificación sin intervención manual del coach.
 */
"use server";

import { prisma } from "@repo/db";
import type { Skill, Progress } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { awardSystemPoints } from "./gamification-actions";
import { withActionLogging } from "../../lib/action-logger";

// Nombres de nivel para las badges automáticas y los mensajes
const LEVEL_NAMES: Record<number, string> = {
  1: "Iniciación",
  2: "Intermedio",
  3: "Avanzado"
};

// Schema Zod para validar entradas de updateSkillProgress
const updateSkillProgressSchema = z.object({
  memberId: z.string().min(1).max(64),
  skillId: z.string().min(1).max(64),
  score: z.number().int().min(0).max(100)
});

/**
 * getSkills
 */
export const getSkills = withActionLogging("getSkills", async () => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    const skills = await prisma.skill.findMany({
      where: { tenantId: session.user.tenantId },
      orderBy: [{ level: "asc" }, { order: "asc" }]
    });
    return { success: true, error: null, data: skills ?? [] };
  } catch (error) {
    logger.error("[getSkills] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

/**
 * getMemberProgress
 */
export const getMemberProgress = withActionLogging("getMemberProgress", async (memberId: string) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    const progress = await prisma.progress.findMany({
      where: {
        tenantId: session.user.tenantId,
        memberId
      },
      include: { skill: true }
    });
    return { success: true, error: null, data: progress ?? [] };
  } catch (error) {
    logger.error("[getMemberProgress] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

/**
 * updateSkillProgress — con integración automática de gamificación
 */
export const updateSkillProgress = withActionLogging(
  "updateSkillProgress",
  async (memberId: string, skillId: string, score: number) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (
      !session?.user?.tenantId ||
      !["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")
    ) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    // Validar inputs
    const parsed = updateSkillProgressSchema.safeParse({ memberId, skillId, score });
    if (!parsed.success) {
      return { success: false, error: "BAD_REQUEST", data: null };
    }
    const { memberId: safeId, skillId: safeSkillId, score: safeScore } = parsed.data;

    // Cargamos el estado previo del progreso para detectar si el skill
    // ya estaba en 100 antes de esta actualización (evitar puntos dobles)
    const previousProgress = await prisma.progress.findUnique({
      where: { memberId_skillId: { memberId: safeId, skillId: safeSkillId } }
    });

    // Cargamos la skill para saber su nivel y nombre.
    // La skill debe pertenecer al tenant activo (previene manipulación de IDs).
    const skill = await prisma.skill.findFirst({
      where: { id: safeSkillId, tenantId: session.user.tenantId }
    });
    if (!skill) {
      return { success: false, error: "NOT_FOUND", data: null };
    }

    // Guardamos el nuevo progreso en la BD
    const progress = await prisma.progress.upsert({
      where: { memberId_skillId: { memberId: safeId, skillId: safeSkillId } },
      update: { score: safeScore, updatedAt: new Date() },
      create: {
        memberId: safeId,
        skillId: safeSkillId,
        score: safeScore,
        tenantId: session.user.tenantId
      }
    });

    logger.info("Progreso actualizado", { memberId: safeId, skillId: safeSkillId, score: safeScore, skillName: skill.name });

    // ① ¿El skill acaba de completarse (de <100 a 100)?
    const wasCompleted = previousProgress?.score === 100;
    const isNowCompleted = safeScore === 100;

    if (isNowCompleted && !wasCompleted) {
      // Primer completado: otorgamos puntos automáticos del sistema
      await awardSystemPoints(
        safeId,
        session.user.tenantId,
        50,
        `Habilidad completada: ${skill.name}`
      );

      logger.info("Skill completada → puntos automáticos", { memberId: safeId, skillName: skill.name });

      // ② ¿Todas las skills del mismo nivel están en 100?
      const levelSkills = await prisma.skill.findMany({
        where: { tenantId: session.user.tenantId, level: skill.level }
      });

      const levelProgress = await prisma.progress.findMany({
        where: {
          tenantId: session.user.tenantId,
          memberId: safeId,
          skillId: { in: levelSkills.map((s: Skill) => s.id) }
        }
      });

      // Verificamos que TODAS las skills del nivel tengan score = 100
      const allCompleted =
        levelSkills.length > 0 &&
        levelSkills.every((ls: Skill) => {
          // La skill recién actualizada ya cuenta con el nuevo score
          if (ls.id === safeSkillId) return safeScore === 100;
          return levelProgress.find((lp: Progress) => lp.skillId === ls.id)?.score === 100;
        });

      if (allCompleted) {
        const levelName = LEVEL_NAMES[skill.level] ?? `Nivel ${skill.level}`;

        // Puntos extra por completar el nivel completo
        await awardSystemPoints(
          safeId,
          session.user.tenantId,
          200,
          `Nivel completo: ${levelName}`
        );

        logger.info("Nivel completo → badge + puntos automáticos", {
          memberId: safeId,
          level: skill.level,
          levelName
        });
      }
    }

    // Invalidamos el caché de las páginas relacionadas con el progreso
    revalidatePath("/dashboard/progress");
    revalidatePath("/dashboard/profile");

    return { success: true, error: null, data: progress };
  } catch (error) {
    logger.error("[updateSkillProgress] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}
);
