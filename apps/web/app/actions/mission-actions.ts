/**
 * mission-actions.ts
 *
 * Server Actions para consultar y completar las misiones del miembro conectado.
 */
"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  completeMemberMission,
  ensureDefaultMissions,
  getMissionPeriodKey,
} from "../../services/gamification/mission-service";
import { evaluateAndAwardBadges } from "../../services/gamification/badge-engine";
import { evaluateAndAwardTitles } from "../../services/gamification/title-engine";
import { evaluateAndAwardStreak } from "../../services/gamification/streak-service";
import { calculateLevelProgress } from "../../services/gamification/level-service";
import { withActionLogging } from "../../lib/action-logger";

export interface CompleteMissionResult {
  success: boolean;
  levelUp: boolean;
  badgesAwarded: string[];
}

async function getSessionMember() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return null;

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true, tenantId: true },
  });
  return member;
}

export const getMyMissions = withActionLogging("getMyMissions", async () => {
  const member = await getSessionMember();
  if (!member) return { success: false as const, data: null };

  await ensureDefaultMissions(member.tenantId);
  const missions = await prisma.mission.findMany({
    where: { tenantId: member.tenantId, isActive: true },
    orderBy: [{ type: "asc" }, { xpReward: "asc" }],
    include: {
      _count: { select: { exercises: true } },
      exercises: {
        orderBy: { order: "asc" },
        include: { exercise: { select: { name: true } } },
      },
    },
  });

  const completions = await prisma.memberMission.findMany({
    where: { memberId: member.id, completedAt: { not: null } },
    select: { missionId: true, periodKey: true },
  });
  const completedKeys = new Set(
    completions.map((c) => `${c.missionId}:${c.periodKey}`)
  );

  return {
    success: true as const,
    data: missions.map((mission) => ({
      ...mission,
      exerciseCount: mission._count.exercises,
      exercisesFormatted: mission.exercises.map((e) => ({
        id: e.id,
        exerciseName: e.exercise?.name ?? e.customName ?? "Ejercicio",
        sets: e.sets,
        reps: e.reps,
        durationSec: e.durationSec,
        restSec: e.restSec,
      })),
      completed: completedKeys.has(`${mission.id}:${getMissionPeriodKey(mission.type)}`),
    })),
  };
});

export const completeMissionAction = withActionLogging(
  "completeMissionAction",
  async (formData: FormData): Promise<CompleteMissionResult> => {
    const rawId = formData.get("missionId");
    const parsed = z.string().min(1).max(64).safeParse(rawId);
    if (!parsed.success) return { success: false, levelUp: false, badgesAwarded: [] };

    const member = await getSessionMember();
    if (!member) return { success: false, levelUp: false, badgesAwarded: [] };

    const before = await prisma.pointLog.aggregate({
      where: { memberId: member.id, tenantId: member.tenantId },
      _sum: { points: true },
    });

    const result = await completeMemberMission(member.id, member.tenantId, parsed.data);
    if (!result.success) return { success: false, levelUp: false, badgesAwarded: [] };

    await evaluateAndAwardStreak(member.id, member.tenantId);
    const [badgeResult] = await Promise.all([
      evaluateAndAwardBadges(member.id, member.tenantId),
      evaluateAndAwardTitles(member.id, member.tenantId),
    ]);

    const after = await prisma.pointLog.aggregate({
      where: { memberId: member.id, tenantId: member.tenantId },
      _sum: { points: true },
    });

    const levelUp =
      calculateLevelProgress(after._sum.points ?? 0).currentLevel >
      calculateLevelProgress(before._sum.points ?? 0).currentLevel;

    revalidatePath("/dashboard/missions");
    revalidatePath("/dashboard/profile");

    return { success: true, levelUp, badgesAwarded: badgeResult.awarded };
  }
);
