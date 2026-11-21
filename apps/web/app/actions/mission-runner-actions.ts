"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "@repo/logger/server";
import { awardSystemPoints } from "./gamification-actions";
import { emitMissionCompletedPost } from "../../services/gamification/mission-feed";

export type StartMissionResult = {
  success: boolean;
  error?: string;
  memberMissionId?: string;
  alreadyStarted?: boolean;
  resumeData?: {
    startedAt: string;
    totalSeconds: number;
    seriesCompleted: Array<{ exerciseId: string; setIndex: number }>;
  };
};

export type FinishMissionResult =
  | { success: true; requiresProof: false; levelUp?: boolean; badgesAwarded?: string[] }
  | { success: true; requiresProof: true; memberMissionId: string }
  | { success: false; error: string };

function getPeriodKey(type: string): string {
  const date = new Date();
  if (type === "DAILY") return date.toISOString().slice(0, 10);
  if (type === "SPECIAL") return "special";
  const monday = new Date(date);
  const weekday = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - weekday + 1);
  return monday.toISOString().slice(0, 10);
}

async function getMemberForSession() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId || !session.user.id) return null;
  return prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true, tenantId: true },
  });
}

function checkExistingStart(existing: {
  id: string;
  startedAt: Date | null;
  completedAt: Date | null;
  proofStatus?: string | null;
  totalSeconds: number | null;
  seriesCompleted: unknown;
} | null): StartMissionResult | null {
  if (
    existing?.completedAt ||
    existing?.proofStatus === "APPROVED" ||
    existing?.proofStatus === "SUBMITTED"
  ) {
    return { success: false, error: "ALREADY_COMPLETED" };
  }
  if (existing?.proofStatus === "PENDING") {
    return { success: false, error: "PROOF_PENDING" };
  }
  if (existing?.startedAt && !existing.completedAt) {
    return {
      success: true,
      memberMissionId: existing.id,
      alreadyStarted: true,
      resumeData: {
        startedAt: existing.startedAt.toISOString(),
        totalSeconds: existing.totalSeconds ?? 0,
        seriesCompleted:
          (existing.seriesCompleted as Array<{ exerciseId: string; setIndex: number }>) ?? [],
      },
    };
  }
  return null;
}

async function upsertMemberMissionStart(
  memberId: string,
  missionId: string,
  periodKey: string,
  existingId?: string
) {
  if (existingId) {
    return prisma.memberMission.update({
      where: { id: existingId },
      data: { startedAt: new Date(), totalSeconds: 0, seriesCompleted: [] },
    });
  }
  return prisma.memberMission.create({
    data: {
      memberId,
      missionId,
      periodKey,
      startedAt: new Date(),
      totalSeconds: 0,
      seriesCompleted: [],
    },
  });
}

async function executeStartMission(missionId: string): Promise<StartMissionResult> {
  try {
    const member = await getMemberForSession();
    if (!member) return { success: false, error: "UNAUTHORIZED" };

    const mission = await prisma.mission.findFirst({
      where: { id: missionId, tenantId: member.tenantId, isActive: true },
      include: { exercises: true },
    });
    if (!mission) return { success: false, error: "MISSION_NOT_FOUND" };
    if (mission.exercises.length === 0) return { success: false, error: "MISSION_HAS_NO_EXERCISES" };

    const periodKey = getPeriodKey(mission.type);
    const existing = await prisma.memberMission.findUnique({
      where: { memberId_missionId_periodKey: { memberId: member.id, missionId: mission.id, periodKey } },
    });
    const earlyReturn = checkExistingStart(existing);
    if (earlyReturn) return earlyReturn;

    const mm = await upsertMemberMissionStart(member.id, mission.id, periodKey, existing?.id);
    revalidatePath("/dashboard/missions");
    return { success: true, memberMissionId: mm.id, alreadyStarted: false };
  } catch {
    return { success: false, error: "INTERNAL_ERROR" };
  }
}

export async function startMissionAction(missionId: string): Promise<StartMissionResult> {
  return withActionLogging("startMissionAction", () => executeStartMission(missionId))();
}

async function getMemberMissionForFinish(memberMissionId: string) {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId || !session.user.id) return { error: "UNAUTHORIZED" as const };

  const mm = await prisma.memberMission.findFirst({
    where: {
      id: memberMissionId,
      member: { userId: session.user.id, tenantId: session.user.tenantId },
    },
    include: { mission: true, member: { select: { id: true, tenantId: true } } },
  });
  if (!mm) return { error: "NOT_FOUND" as const };
  if (mm.completedAt || mm.proofStatus === "APPROVED") return { error: "ALREADY_COMPLETED" as const };
  if (!mm.startedAt) return { error: "NOT_STARTED" as const };
  return { mm };
}

async function finishWithPoints(
  mm: { id: string; member: { id: string; tenantId: string }; mission: { name: string; xpReward: number } },
  totalSeconds: number,
  seriesCompleted: Array<{ exerciseId: string; setIndex: number }>,
  rpe?: number | null
): Promise<FinishMissionResult> {
  await prisma.memberMission.update({
    where: { id: mm.id },
    data: {
      completedAt: new Date(),
      finishedAt: new Date(),
      totalSeconds,
      seriesCompleted: seriesCompleted as never,
      proofStatus: null,
      rpe: rpe ?? null,
    },
  });
  const result = await awardSystemPoints(
    mm.member.id,
    mm.member.tenantId,
    mm.mission.xpReward,
    `Misión completada: ${mm.mission.name}`
  );
  await emitMissionCompletedPost({
    memberId: mm.member.id,
    missionName: mm.mission.name,
    durationSeconds: totalSeconds,
    xpReward: mm.mission.xpReward,
    rpe: rpe ?? null,
  }).catch(() => {});
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/profile");
  return {
    success: true,
    requiresProof: false as const,
    levelUp: (result as { levelUp?: boolean }).levelUp ?? false,
    badgesAwarded: (result as { badges?: string[] }).badges ?? [],
  };
}

async function finishWithProof(
  mmId: string,
  totalSeconds: number,
  seriesCompleted: Array<{ exerciseId: string; setIndex: number }>,
  rpe?: number | null
): Promise<FinishMissionResult> {
  await prisma.memberMission.update({
    where: { id: mmId },
    data: {
      completedAt: null,
      finishedAt: new Date(),
      totalSeconds,
      seriesCompleted: seriesCompleted as never,
      proofStatus: "PENDING",
      rpe: rpe ?? null,
    },
  });
  revalidatePath("/dashboard/missions");
  return { success: true, requiresProof: true as const, memberMissionId: mmId };
}

async function executeFinishMission(
  memberMissionId: string,
  totalSeconds: number,
  seriesCompleted: Array<{ exerciseId: string; setIndex: number }>,
  rpe?: number | null
): Promise<FinishMissionResult> {
  try {
    const { mm, error } = await getMemberMissionForFinish(memberMissionId);
    if (error || !mm) return { success: false, error: error ?? "NOT_FOUND" };

    if (!mm.mission.requiresProof) {
      return finishWithPoints(mm, totalSeconds, seriesCompleted, rpe);
    }
    return finishWithProof(mm.id, totalSeconds, seriesCompleted, rpe);
  } catch {
    return { success: false, error: "INTERNAL_ERROR" };
  }
}

export async function finishMissionAction(
  memberMissionId: string,
  totalSeconds: number,
  seriesCompleted: Array<{ exerciseId: string; setIndex: number }>,
  rpe?: number | null
): Promise<FinishMissionResult> {
  return withActionLogging("finishMissionAction", () =>
    executeFinishMission(memberMissionId, totalSeconds, seriesCompleted, rpe)
  )();
}
