#!/usr/bin/env node
/**
 * packages/exercise/src/seed-script.ts
 * Ejecutable con: npx tsx packages/exercise/src/seed-script.ts
 */
import { prisma } from "@repo/db";
import { EXERCISE_SEED } from "./seed/exercises";
import type { SeedExercise } from "./seed/exercises";

async function upsertSeedExercise(ex: SeedExercise) {
  const existing = await prisma.exercise.findFirst({
    where: { name: ex.name, tenantId: null },
  });
  if (existing) {
    return false;
  }
  await prisma.exercise.create({
    data: {
      name: ex.name,
      category: ex.category,
      muscleGroup: ex.muscleGroup,
      equipment: ex.equipment,
      defaultSets: ex.defaultSets,
      defaultReps: ex.defaultReps ?? null,
      defaultDurationSec: ex.defaultDurationSec ?? null,
      defaultRestSec: ex.defaultRestSec,
      description: ex.description ?? null,
      tenantId: null,
    },
  });
  return true;
}

async function main() {
  let created = 0;
  let skipped = 0;

  for (const ex of EXERCISE_SEED) {
    const wasCreated = await upsertSeedExercise(ex);
    if (wasCreated) {
      created++;
    } else {
      skipped++;
    }
  }

  console.log(`✅ Seed: ${created} creados, ${skipped} ya existían`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
