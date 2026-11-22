/**
 * packages/db/prisma/seeds/frames-seed.ts
 *
 * Seed de marcos de avatar desbloqueables (SPRINT v2.2).
 */
import { prisma } from "../../src";

export const SEED_FRAMES = [
  {
    name: "Sin Marco",
    styleKey: "none",
    order: 0,
    isDefault: true,
    unlockLevel: null,
    unlockBadge: null,
    description: "Avatar clásico sin marco decorativo",
  },
  {
    name: "Marco Bronce",
    styleKey: "bronze",
    order: 1,
    isDefault: false,
    unlockLevel: 5,
    unlockBadge: null,
    description: "Desbloqueado al alcanzar el Nivel 5",
  },
  {
    name: "Marco Plata",
    styleKey: "silver",
    order: 2,
    isDefault: false,
    unlockLevel: 10,
    unlockBadge: null,
    description: "Desbloqueado al alcanzar el Nivel 10",
  },
  {
    name: "Marco Oro",
    styleKey: "gold",
    order: 3,
    isDefault: false,
    unlockLevel: 15,
    unlockBadge: null,
    description: "Desbloqueado al alcanzar el Nivel 15",
  },
  {
    name: "Marco Prismático",
    styleKey: "prismatic",
    order: 4,
    isDefault: false,
    unlockLevel: 20,
    unlockBadge: null,
    description: "Desbloqueado al alcanzar el Nivel 20",
  },
  {
    name: "Marco Prisma",
    styleKey: "prisma",
    order: 5,
    isDefault: false,
    unlockLevel: null,
    unlockBadge: "Prisma",
    description: "Desbloqueado al obtener la insignia Prisma",
  },
  {
    name: "Marco Perseverancia",
    styleKey: "perseverance",
    order: 6,
    isDefault: false,
    unlockLevel: null,
    unlockBadge: "Perseverancia",
    description: "Desbloqueado al obtener la insignia Perseverancia",
  },
];

export async function seedFrames() {
  console.log("Seedeando marcos de avatar...");
  for (const frame of SEED_FRAMES) {
    await prisma.frame.upsert({
      where: { name: frame.name },
      update: {
        styleKey: frame.styleKey,
        order: frame.order,
        isDefault: frame.isDefault,
        unlockLevel: frame.unlockLevel,
        unlockBadge: frame.unlockBadge,
        description: frame.description,
      },
      create: {
        name: frame.name,
        styleKey: frame.styleKey,
        order: frame.order,
        isDefault: frame.isDefault,
        unlockLevel: frame.unlockLevel,
        unlockBadge: frame.unlockBadge,
        description: frame.description,
      },
    });
  }
  console.log(`Seedeados ${SEED_FRAMES.length} marcos correctamente.`);
}

if (process.argv[1]?.endsWith("frames-seed.ts")) {
  seedFrames()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Error al seedear marcos:", err);
      process.exit(1);
    });
}
