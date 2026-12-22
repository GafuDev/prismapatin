"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { listExercises, addCustomExercise } from "../services/exercise-service";
import { findDuplicateExerciseForTenant } from "../queries/exercise-queries";
import { exerciseInputSchema } from "../schemas";
import { withActionLogging } from "@repo/logger/server";

async function getAuthorizedSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) return { session: null, error: "UNAUTHORIZED" as const };
  if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
    return { session: null, error: "FORBIDDEN" as const };
  }
  return { session, error: null };
}

function revalidateExercisePaths() {
  revalidatePath("/dashboard/training/exercises");
  revalidatePath("/dashboard/training/templates");
  revalidatePath("/dashboard/training/missions/new");
  revalidatePath("/dashboard/training/missions/[id]", "page");
}

export async function getExercisesAction() {
  return withActionLogging("getExercisesAction", async () => {
    const session = await getServerSession(authOptions);
    if (!session?.user?.tenantId) {
      return { success: false as const, error: "UNAUTHORIZED", data: null };
    }
    const exercises = await listExercises(session.user.tenantId);
    return { success: true as const, error: null, data: exercises };
  })();
}

export async function createCustomExerciseAction(input: unknown) {
  return withActionLogging("createCustomExerciseAction", async () => {
    const { session, error } = await getAuthorizedSession();
    if (error || !session) return { success: false as const, error: error ?? "UNAUTHORIZED" };

    const result = await addCustomExercise(session.user.tenantId, input);
    if (!result.ok) return { success: false as const, error: result.error };

    revalidateExercisePaths();
    return { success: true as const, exerciseId: result.exerciseId };
  })();
}

export async function updateCustomExerciseAction(exerciseId: string, input: unknown) {
  return withActionLogging("updateCustomExerciseAction", async () => {
    const { session, error } = await getAuthorizedSession();
    if (error || !session) return { success: false as const, error: error ?? "UNAUTHORIZED" };

    const existing = await prisma.exercise.findFirst({
      where: { id: exerciseId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false as const, error: "NOT_FOUND" };

    const parsed = exerciseInputSchema.safeParse(input);
    if (!parsed.success) return { success: false as const, error: "BAD_REQUEST" };

    const trimmedName = parsed.data.name.trim();
    const duplicate = await findDuplicateExerciseForTenant(
      session.user.tenantId,
      trimmedName,
      exerciseId
    );
    if (duplicate) return { success: false as const, error: "DUPLICATE_NAME" };

    await prisma.exercise.update({
      where: { id: exerciseId },
      data: {
        name: trimmedName,
        category: parsed.data.category,
        muscleGroup: parsed.data.muscleGroup,
        equipment: parsed.data.equipment,
        defaultSets: parsed.data.defaultSets,
        defaultReps: parsed.data.defaultReps ?? null,
        defaultDurationSec: parsed.data.defaultDurationSec ?? null,
        defaultRestSec: parsed.data.defaultRestSec,
        description: parsed.data.description ?? null,
      },
    });

    revalidateExercisePaths();
    return { success: true as const };
  })();
}

export async function getExerciseMissionUsageCountAction(exerciseId: string) {
  return withActionLogging("getExerciseMissionUsageCountAction", async () => {
    const { session, error } = await getAuthorizedSession();
    if (error || !session) return { success: false as const, error: error ?? "UNAUTHORIZED", count: 0 };

    const count = await prisma.missionExercise.count({
      where: {
        exerciseId,
        mission: { tenantId: session.user.tenantId },
      },
    });
    return { success: true as const, count };
  })();
}

export async function deleteCustomExerciseAction(exerciseId: string) {
  return withActionLogging("deleteCustomExerciseAction", async () => {
    const { session, error } = await getAuthorizedSession();
    if (error || !session) return { success: false as const, error: error ?? "UNAUTHORIZED" };

    const existing = await prisma.exercise.findFirst({
      where: { id: exerciseId, tenantId: session.user.tenantId, isActive: true },
    });
    if (!existing) return { success: false as const, error: "NOT_FOUND" };

    await prisma.$transaction([
      prisma.missionExercise.updateMany({
        where: { exerciseId, customName: null },
        data: { customName: existing.name },
      }),
      prisma.exercise.update({
        where: { id: exerciseId },
        data: { isActive: false },
      }),
    ]);
    revalidateExercisePaths();
    return { success: true as const };
  })();
}

export async function restoreCustomExerciseAction(exerciseId: string) {
  return withActionLogging("restoreCustomExerciseAction", async () => {
    const { session, error } = await getAuthorizedSession();
    if (error || !session) return { success: false as const, error: error ?? "UNAUTHORIZED" };

    const existing = await prisma.exercise.findFirst({
      where: { id: exerciseId, tenantId: session.user.tenantId, isActive: false },
    });
    if (!existing) return { success: false as const, error: "NOT_FOUND" };

    await prisma.exercise.update({
      where: { id: exerciseId },
      data: { isActive: true },
    });
    revalidateExercisePaths();
    return { success: true as const };
  })();
}
