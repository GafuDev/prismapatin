/**
 * season-service.ts
 *
 * Calcula progreso de temporada sin modificar ni reiniciar la XP historica.
 */

import { prisma } from "@repo/db";

export async function getMemberSeasons(memberId: string, tenantId: string) {
  const seasons = await prisma.season.findMany({
    where: { tenantId },
    include: { rewards: { orderBy: { requiredXp: "asc" } } },
    orderBy: { startsAt: "desc" }
  });

  return Promise.all(
    seasons.map(async (season) => {
      const xp = await prisma.pointLog.aggregate({
        where: {
          memberId,
          tenantId,
          createdAt: { gte: season.startsAt, lte: season.endsAt }
        },
        _sum: { points: true }
      });

      await prisma.memberSeason.upsert({
        where: { memberId_seasonId: { memberId, seasonId: season.id } },
        update: {},
        create: { memberId, seasonId: season.id }
      });

      return { ...season, xp: xp._sum.points ?? 0 };
    })
  );
}
