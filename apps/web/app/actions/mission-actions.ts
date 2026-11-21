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
import { withActionLogging } from "@repo/logger/server";

export interface CompleteMissionResult {
  success: boolean;
  levelUp: boolean;
  newLevel?: number;
  badgesAwarded: string[];
}

async function getSessionMember() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return null;

  return prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true, tenantId: true },
  });
}

function formatExercises(
  exercises: Array<{
    id: string;
    sets: number;
    reps: number | null;
    durationSec: number | null;
    restSec: number;
    customName: string | null;
    exercise: { name: string } | null;
  }>
) {
  return exercises.map((e) => ({
    id: e.id,
    exerciseName: e.exercise?.name ?? e.customName ?? "Ejercicio",
    sets: e.sets,
    reps: e.reps,
    durationSec: e.durationSec,
    restSec: e.restSec,
  }));
}

async function fetchMemberMissionsData(tenantId: string, memberId: string) {
  await ensureDefaultMissions(tenantId);
  const missions = await prisma.mission.findMany({
    where: { tenantId, isActive: true },
    orderBy: [{ type: "asc" }, { xpReward: "asc" }],
    include: {
      _count: { select: { exercises: true } },
      exercises: {
        orderBy: { order: "asc" },
        include: { exercise: { select: { name: true } } },
      },
    },
  });
  const memberMissions = await prisma.memberMission.findMany({
    where: { memberId },
    select: {
      id: true,
      missionId: true,
      periodKey: true,
      completedAt: true,
      proofStatus: true,
      proofUrl: true,
      reviewNote: true,
    },
  });
  return { missions, memberMissions };
}

export async function getMyMissions() {
  return withActionLogging("getMyMissions", async () => {
    const member = await getSessionMember();
    if (!member) return { success: false as const, data: null };

    const { missions, memberMissions } = await fetchMemberMissionsData(member.tenantId, member.id);
    const mmMap = new Map(memberMissions.map((mm) => [`${mm.missionId}:${mm.periodKey}`, mm]));

    const data = missions.map((mission) => {
      const periodKey = getMissionPeriodKey(mission.type);
      const mm = mmMap.get(`${mission.id}:${periodKey}`);
      return {
        ...mission,
        exerciseCount: mission._count.exercises,
        exercisesFormatted: formatExercises(mission.exercises),
        memberMissionId: mm?.id ?? null,
        proofStatus: mm?.proofStatus ?? null,
        proofUrl: mm?.proofUrl ?? null,
        reviewNote: mm?.reviewNote ?? null,
        completed: Boolean(mm?.completedAt || mm?.proofStatus === "APPROVED"),
      };
    });
    return { success: true as const, data };
  })();
}

async function executeCompleteMission(memberId: string, tenantId: string, missionId: string) {
  const before = await prisma.pointLog.aggregate({
    where: { memberId, tenantId },
    _sum: { points: true },
  });
  const result = await completeMemberMission(memberId, tenantId, missionId);
  if (!result.success) return { success: false, levelUp: false, badgesAwarded: [] };

  await evaluateAndAwardStreak(memberId, tenantId);
  const [badgeResult] = await Promise.all([
    evaluateAndAwardBadges(memberId, tenantId),
    evaluateAndAwardTitles(memberId, tenantId),
  ]);
  const after = await prisma.pointLog.aggregate({
    where: { memberId, tenantId },
    _sum: { points: true },
  });
  const beforeLevel = calculateLevelProgress(before._sum.points ?? 0).currentLevel;
  const newLevel = calculateLevelProgress(after._sum.points ?? 0).currentLevel;
  const levelUp = newLevel > beforeLevel;

  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/profile");
  return { success: true, levelUp, newLevel: levelUp ? newLevel : undefined, badgesAwarded: badgeResult.awarded };
}

export async function completeMissionAction(formData: FormData): Promise<CompleteMissionResult> {
  return withActionLogging("completeMissionAction", async () => {
    const rawId = formData.get("missionId");
    const parsed = z.string().min(1).max(64).safeParse(rawId);
    if (!parsed.success) return { success: false, levelUp: false, badgesAwarded: [] };

    const member = await getSessionMember();
    if (!member) return { success: false, levelUp: false, badgesAwarded: [] };

    return executeCompleteMission(member.id, member.tenantId, parsed.data);
  })();
}
