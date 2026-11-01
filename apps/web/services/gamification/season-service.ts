/**
 * season-service.ts
 *
 * Calcula progreso de temporada sin modificar ni reiniciar la XP historica.
 *
 * SRP (Oct 2026): Se separo el side-effect de registro en `joinSeason`.
 * `getMemberSeasons` es ahora pura lectura.
 */

import { prisma } from "@repo/db";

/**
 * joinSeason
 *
 * Registra que el miembro participa en la temporada (upsert).
 * Debe llamarse explicitamente desde una accion de escritura.
 */
export async function joinSeason(memberId: string, seasonId: string) {
  await prisma.memberSeason.upsert({
    where: { memberId_seasonId: { memberId, seasonId } },
    update: {},
    create: { memberId, seasonId }
  });
}

/**
 * getMemberSeasons
 *
 * Solo lectura: devuelve las temporadas del tenant con la XP del miembro
 * acumulada dentro del rango de cada temporada.
 * No realiza escrituras ni side-effects.
 */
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

      return { ...season, xp: xp._sum.points ?? 0 };
    })
  );
}
