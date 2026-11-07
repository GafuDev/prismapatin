/**
 * season-actions.ts
 *
 * Consulta las temporadas visibles para el miembro conectado.
 */
"use server";

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { getMemberSeasons, joinSeason } from "../../services/gamification/season-service";
import { withActionLogging } from "../../lib/action-logger";

export const getMySeasons = withActionLogging("getMySeasons", async () => {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return { success: false as const, data: [] };

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true }
  });
  if (!member) return { success: false as const, data: [] };

  const seasons = await getMemberSeasons(member.id, session.user.tenantId);

  // Registrar participacion del miembro en cada temporada activa
  await Promise.all(seasons.map((season) => joinSeason(member.id, season.id)));

  return {
    success: true as const,
    data: seasons
  };
});