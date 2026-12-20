"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { withActionLogging } from "@repo/logger/server";
import { revalidatePath } from "next/cache";
import { canCreateMission } from "../../lib/plan-guard";
import { MISSION_TEMPLATES } from "../../lib/mission-templates";

export type MissionType = "DAILY" | "WEEKLY" | "SPECIAL";

export interface MissionInput {
  name: string;
  description: string;
  type: MissionType;
  xpReward: number;
  isActive?: boolean;
  category?: "TRAINING" | "TECHNIQUE" | "OTHER";
  requiresProof?: boolean;
}

const addExerciseSchema = z
  .object({
    missionId: z.string().min(1),
    exerciseId: z.string().optional(),
    customName: z.string().min(2).max(80).optional(),
    sets: z.coerce.number().int().min(1).max(20),
    reps: z.coerce.number().int().min(1).max(500).optional(),
    durationSec: z.coerce.number().int().min(5).max(3600).optional(),
    restSec: z.coerce.number().int().min(0).max(600),
    notes: z.string().max(200).optional(),
  })
  .refine((d) => Boolean(d.reps) !== Boolean(d.durationSec), {
    message: "El ejercicio debe ser por reps o por duración, no ambos.",
  })
  .refine((d) => Boolean(d.exerciseId) || Boolean(d.customName), {
    message: "Debe tener exerciseId o customName.",
  });

function checkMissionPermissions(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "");
}

async function getCoachSession() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return { session: null, error: "UNAUTHORIZED" as const };
  if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
    return { session: null, error: "FORBIDDEN" as const };
  }
  return { session, error: null };
}

async function assertMissionOwnership(missionId: string, tenantId: string) {
  const mission = await prisma.mission.findFirst({
    where: { id: missionId, tenantId },
    select: { id: true },
  });
  if (!mission) throw new Error("MISSION_NOT_FOUND");
  return mission;
}

async function getNextOrder(missionId: string): Promise<number> {
  const last = await prisma.missionExercise.findFirst({
    where: { missionId },
    orderBy: { order: "desc" },
    select: { order: true },
  });
  return (last?.order ?? -1) + 1;
}

function revalidateMissionPaths() {
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/missions/manage");
}

async function checkDuplicateMission(tenantId: string, name: string) {
  return prisma.mission.findFirst({
    where: { tenantId, name },
    select: { id: true },
  });
}

export async function createMissionAction(data: MissionInput) {
  return withActionLogging("createMissionAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      const plan = await canCreateMission(session!.user.tenantId, data.type);
      if (!plan.allowed) {
        return { success: false, error: "PLAN_LIMIT_REACHED", message: plan.reason, used: plan.used, limit: plan.limit, data: null };
      }

      const existing = await checkDuplicateMission(session!.user.tenantId, data.name);
      if (existing) {
        return { success: false, error: "DUPLICATE_NAME", existingId: existing.id, data: null };
      }

      const mission = await prisma.mission.create({
        data: {
          tenantId: session!.user.tenantId,
          name: data.name,
          description: data.description,
          type: data.type,
          xpReward: data.xpReward,
          isActive: data.isActive ?? true,
          category: data.category ?? "OTHER",
          requiresProof: data.requiresProof ?? false,
        },
      });
      revalidateMissionPaths();
      return { success: true, error: null, data: mission };
    } catch (err) {
      logger.error("[createMissionAction] Error", { error: String(err) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function updateMissionAction(id: string, data: Partial<MissionInput>) {
  return withActionLogging("updateMissionAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      const mission = await prisma.mission.findFirst({ where: { id, tenantId: session!.user.tenantId } });
      if (!mission) return { success: false, error: "NOT_FOUND", data: null };

      const updated = await prisma.mission.update({
        where: { id: mission.id },
        data: {
          name: data.name,
          description: data.description,
          type: data.type,
          xpReward: data.xpReward,
          isActive: data.isActive,
          category: data.category ?? mission.category,
          requiresProof: data.requiresProof !== undefined ? data.requiresProof : mission.requiresProof,
        },
      });
      revalidateMissionPaths();
      return { success: true, error: null, data: updated };
    } catch (err) {
      logger.error("[updateMissionAction] Error", { error: String(err) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function toggleMissionAction(id: string) {
  return withActionLogging("toggleMissionAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      const mission = await prisma.mission.findFirst({ where: { id, tenantId: session!.user.tenantId } });
      if (!mission) return { success: false, error: "NOT_FOUND", data: null };

      const updated = await prisma.mission.update({ where: { id: mission.id }, data: { isActive: !mission.isActive } });
      revalidateMissionPaths();
      return { success: true, error: null, data: updated };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function deleteMissionAction(id: string) {
  return withActionLogging("deleteMissionAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      await prisma.mission.delete({ where: { id, tenantId: session!.user.tenantId } });
      revalidateMissionPaths();
      return { success: true, error: null, data: null };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function addExerciseToMissionAction(input: unknown) {
  return withActionLogging("addExerciseToMissionAction", async () => {
    const { session, error } = await getCoachSession();
    if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };
    const parsed = addExerciseSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

    try {
      await assertMissionOwnership(parsed.data.missionId, session.user.tenantId);
      const order = await getNextOrder(parsed.data.missionId);
      const { missionId, exerciseId, customName, sets, reps, durationSec, restSec, notes } = parsed.data;
      const created = await prisma.missionExercise.create({
        data: { missionId, exerciseId: exerciseId ?? null, customName: customName ?? null, sets, reps: reps ?? null, durationSec: durationSec ?? null, restSec, notes: notes ?? null, order },
      });
      revalidatePath("/dashboard/missions/manage");
      return { success: true, missionExerciseId: created.id };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}

export async function updateMissionExerciseAction(
  missionExerciseId: string,
  data: { sets?: number; reps?: number | null; durationSec?: number | null; restSec?: number; notes?: string | null }
) {
  return withActionLogging("updateMissionExerciseAction", async () => {
    const { session, error } = await getCoachSession();
    if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

    const existing = await prisma.missionExercise.findFirst({
      where: { id: missionExerciseId, mission: { tenantId: session.user.tenantId } },
      select: { id: true },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    await prisma.missionExercise.update({ where: { id: missionExerciseId }, data });
    revalidatePath("/dashboard/missions/manage");
    return { success: true };
  })();
}

export async function deleteMissionExerciseAction(missionExerciseId: string) {
  return withActionLogging("deleteMissionExerciseAction", async () => {
    const { session, error } = await getCoachSession();
    if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

    const existing = await prisma.missionExercise.findFirst({
      where: { id: missionExerciseId, mission: { tenantId: session.user.tenantId } },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    await prisma.missionExercise.delete({ where: { id: missionExerciseId } });
    revalidatePath("/dashboard/missions/manage");
    return { success: true };
  })();
}

export async function reorderMissionExercisesAction(missionId: string, orderedIds: string[]) {
  return withActionLogging("reorderMissionExercisesAction", async () => {
    const { session, error } = await getCoachSession();
    if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

    try {
      await assertMissionOwnership(missionId, session.user.tenantId);
      await prisma.$transaction(
        orderedIds.map((id, index) => prisma.missionExercise.update({ where: { id }, data: { order: index } }))
      );
      revalidatePath("/dashboard/missions/manage");
      return { success: true };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}

export async function updateMissionDurationAction(missionId: string, durationMinutes: number | null) {
  return withActionLogging("updateMissionDurationAction", async () => {
    const { session, error } = await getCoachSession();
    if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };
    if (durationMinutes !== null && (durationMinutes < 1 || durationMinutes > 180)) {
      return { success: false, error: "BAD_REQUEST" };
    }
    try {
      await assertMissionOwnership(missionId, session.user.tenantId);
      await prisma.mission.update({ where: { id: missionId }, data: { durationMinutes } });
      revalidatePath("/dashboard/missions/manage");
      return { success: true };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}

async function resolveTemplateExercises(exerciseNames: string[], tenantId: string) {
  const exercisesInDb = await prisma.exercise.findMany({
    where: { isActive: true, name: { in: exerciseNames }, OR: [{ tenantId: null }, { tenantId }] },
    select: { id: true, name: true },
  });
  const nameToId = new Map(exercisesInDb.map((e) => [e.name, e.id]));
  const missing = exerciseNames.filter((n) => !nameToId.has(n));
  return { nameToId, missing };
}

export async function createMissionFromTemplateAction(templateKey: string) {
  return withActionLogging("createMissionFromTemplateAction", async () => {
    const { session, error } = await getCoachSession();
    if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

    const template = MISSION_TEMPLATES.find((t) => t.key === templateKey);
    if (!template) return { success: false, error: "TEMPLATE_NOT_FOUND" };

    try {
      const exerciseNames = template.exercises.map((e) => e.exerciseName);
      const { nameToId, missing } = await resolveTemplateExercises(exerciseNames, session.user.tenantId);
      if (missing.length > 0) {
        return { success: false, error: `MISSING_EXERCISES: ${missing.join(", ")}` };
      }

      const mission = await prisma.mission.create({
        data: {
          tenantId: session.user.tenantId, name: template.name, description: template.description,
          type: template.type, xpReward: template.xpReward, durationMinutes: template.durationMinutes,
          category: template.category ?? "OTHER",
          templateName: template.key, isActive: false,
          exercises: {
            create: template.exercises.map((e, index) => ({
              exerciseId: nameToId.get(e.exerciseName)!, sets: e.sets, reps: e.reps ?? null,
              durationSec: e.durationSec ?? null, restSec: e.restSec, notes: e.notes ?? null, order: index,
            })),
          },
        },
      });
      revalidatePath("/dashboard/missions/manage");
      return { success: true, missionId: mission.id };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}
