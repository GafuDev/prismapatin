/**
 * ranking-actions.ts
 *
 * Ranking limitado siempre al tenant de la sesion.
 */
"use server";

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { calculateLevelProgress } from "../../services/gamification/level-service";
import { withActionLogging } from "../../lib/action-logger";

export const getTenantRanking = withActionLogging("getTenantRanking", async () => {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return { success: false as const, data: [] };

  const totals = await prisma.pointLog.groupBy({
    by: ["memberId"],
    where: { tenantId: session.user.tenantId },
    _sum: { points: true },
    orderBy: { _sum: { points: "desc" } },
    take: 10
  });

  const members = await prisma.member.findMany({
    where: { tenantId: session.user.tenantId, id: { in: totals.map((item) => item.memberId) } },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      equippedFrame: { select: { styleKey: true } },
    }
  });
  const memberMap = new Map(members.map((member) => [member.id, member]));

  return {
    success: true as const,
    data: totals.flatMap((item, index) => {
      const member = memberMap.get(item.memberId);
      if (!member) return [];
      const xp = item._sum.points ?? 0;
      return [{ position: index + 1, member, xp, level: calculateLevelProgress(xp).currentLevel }];
    })
  };
});
