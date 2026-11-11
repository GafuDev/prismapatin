/**
 * packages/db/prisma/seeds/feed-seed.ts
 *
 * Seed de demostración para el Muro de Logros v2.0 (Fase 7).
 * Compatible con ESM (usa import.meta en lugar de require.main).
 */
import { prisma } from "../../src";

export async function seedAchievementFeed() {
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) return null;

  const member = await prisma.member.findFirst({
    where: { tenantId: tenant.id },
  });
  if (!member) return null;

  return prisma.achievementPost.create({
    data: {
      tenantId: tenant.id,
      memberId: member.id,
      type: "BADGE_UNLOCKED",
      title: "¡Insignia Prisma Desbloqueada!",
      subtitle: "Ha completado todos los requisitos técnicos de la temporada.",
      icon: "💎",
      reactions: {
        create: [
          { memberId: member.id, type: "APPLAUSE" },
          { memberId: member.id, type: "FIRE" },
        ],
      },
    },
  });
}

// Detección ESM-safe de ejecución directa (reemplaza require.main)
if (process.argv[1]?.endsWith("feed-seed.ts")) {
  seedAchievementFeed()
    .then(() => {
      console.log("Seed de muro de logros completado.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Error al ejecutar seed de muro de logros:", err);
      process.exit(1);
    });
}