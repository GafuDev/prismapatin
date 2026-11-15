"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { listExercises, addCustomExercise } from "../services/exercise-service";
import { withActionLogging } from "@repo/logger/server";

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
    const session = await getServerSession(authOptions);
    if (!session?.user?.tenantId) return { success: false as const, error: "UNAUTHORIZED" };
    if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
      return { success: false as const, error: "FORBIDDEN" };
    }

    const result = await addCustomExercise(session.user.tenantId, input);
    if (!result.ok) return { success: false as const, error: result.error };

    revalidatePath("/dashboard/exercises");
    return { success: true as const, exerciseId: result.exerciseId };
  })();
}
