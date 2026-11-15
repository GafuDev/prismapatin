import { prisma } from "@repo/db";

export async function findExercisesForTenant(tenantId: string) {
  return prisma.exercise.findMany({
    where: {
      isActive: true,
      OR: [{ tenantId: null }, { tenantId }],
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
}

export async function findExerciseByNameGlobal(name: string) {
  return prisma.exercise.findFirst({
    where: { name, tenantId: null },
  });
}

export async function createExercise(data: {
  tenantId: string | null;
  name: string;
  category: string;
  muscleGroup: string;
  equipment: string;
  defaultSets: number;
  defaultReps: number | null;
  defaultDurationSec: number | null;
  defaultRestSec: number;
  description: string | null;
}) {
  return prisma.exercise.create({ data: data as never });
}
