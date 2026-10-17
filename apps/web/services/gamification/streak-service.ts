/**
 * streak-service.ts
 *
 * Calcula la racha desde dias con actividad real en PointLog.
 * Los premios de XP se registran una sola vez usando una razon estable.
 */

import { prisma } from "@repo/db";
import { awardSystemBadgeByName } from "./badge-engine";

const STREAK_XP_REWARDS = [
  { days: 3, xp: 20 },
  { days: 7, xp: 50 },
  { days: 14, xp: 100 }
] as const;

export type StreakResult = {
  currentDays: number;
  rewarded: number[];
};

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getMemberStreak(memberId: string, tenantId: string): Promise<number> {
  const logs = await prisma.pointLog.findMany({
    where: { memberId, tenantId, NOT: { reason: { startsWith: "Racha alcanzada:" } } },
    select: { createdAt: true },
    orderBy: { createdAt: "desc" }
  });

  const activeDays = new Set(logs.map((log) => dayKey(log.createdAt)));
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);

  // La racha sigue vigente durante el dia siguiente a la ultima actividad.
  if (!activeDays.has(dayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);

  let currentDays = 0;
  while (activeDays.has(dayKey(cursor))) {
    currentDays += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return currentDays;
}

export async function evaluateAndAwardStreak(memberId: string, tenantId: string): Promise<StreakResult> {
  const currentDays = await getMemberStreak(memberId, tenantId);
  const eligible = STREAK_XP_REWARDS.filter((reward) => currentDays >= reward.days);

  if (eligible.length === 0) return { currentDays, rewarded: [] };

  const existing = await prisma.pointLog.findMany({
    where: {
      memberId,
      tenantId,
      reason: { in: eligible.map((reward) => `Racha alcanzada: ${reward.days} dias`) }
    },
    select: { reason: true }
  });
  const existingReasons = new Set(existing.map((log) => log.reason));
  const pending = eligible.filter(
    (reward) => !existingReasons.has(`Racha alcanzada: ${reward.days} dias`)
  );

  if (pending.length > 0) {
    await prisma.pointLog.createMany({
      data: pending.map((reward) => ({
        memberId,
        tenantId,
        points: reward.xp,
        reason: `Racha alcanzada: ${reward.days} dias`,
        type: "system",
        createdById: null
      }))
    });
  }

  if (currentDays >= 90) {
    await awardSystemBadgeByName(memberId, tenantId, "Perseverancia");
  }

  return { currentDays, rewarded: pending.map((reward) => reward.days) };
}
