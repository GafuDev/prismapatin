import {
  findExercisesForTenant,
  findDuplicateExerciseForTenant,
  createExercise,
} from "../queries/exercise-queries";
import { exerciseInputSchema } from "../schemas";
import type { ExerciseInput } from "../schemas";

/**
 * Logica de negocio PURA. Sin auth, sin "use server", sin revalidatePath.
 * Reutilizable en Server Actions (hoy) y en API REST (futuro).
 */
export async function listExercises(tenantId: string) {
  return findExercisesForTenant(tenantId);
}

export async function addCustomExercise(tenantId: string, rawInput: unknown) {
  const parsed = exerciseInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false as const, error: "BAD_REQUEST" as const };

  const d: ExerciseInput = parsed.data;
  const trimmedName = d.name.trim();
  const duplicate = await findDuplicateExerciseForTenant(tenantId, trimmedName);
  if (duplicate) {
    return { ok: false as const, error: "DUPLICATE_NAME" as const };
  }

  const created = await createExercise({
    tenantId,
    name: trimmedName,
    category: d.category,
    muscleGroup: d.muscleGroup,
    equipment: d.equipment,
    defaultSets: d.defaultSets,
    defaultReps: d.defaultReps ?? null,
    defaultDurationSec: d.defaultDurationSec ?? null,
    defaultRestSec: d.defaultRestSec,
    description: d.description ?? null,
  });

  return { ok: true as const, exerciseId: created.id };
}
