/**
 * mission-actions.ts
 *
 * Server Actions para consultar y completar las misiones del miembro conectado.
 */
"use server";

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  completeMemberMission,
  ensureDefaultMissions,
  getMissionPeriodKey
} from "../../services/gamification/mission-service";
import { evaluateAndAwardBadges } from "../../services/gamification/badge-engine";
import { evaluateAndAwardTitles } from "../../services/gamification/title-engine";
import { evaluateAndAwardStreak } from "../../services/gamification/streak-service";
import { withActionLogging } from "../../lib/action-logger";

async function getSessionMember() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return null;

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true, tenantId: true }
  });
  return member;
}

export const getMyMissions = withActionLogging("getMyMissions", async () => {
  const member = await getSessionMember();
  if (!member) return { success: false as const, data: null };

  await ensureDefaultMissions(member.tenantId);
  const missions = await prisma.mission.findMany({
    where: { tenantId: member.tenantId, isActive: true },
    orderBy: [{ type: "asc" }, { xpReward: "asc" }]
  });

  const completions = await prisma.memberMission.findMany({
    where: { memberId: member.id },
    select: { missionId: true, periodKey: true }
  });
  const completedKeys = new Set(
    completions.map((completion) => `${completion.missionId}:${completion.periodKey}`)
  );

  return {
    success: true as const,
    data: missions.map((mission) => ({
      ...mission,
      completed: completedKeys.has(`${mission.id}:${getMissionPeriodKey(mission.type)}`)
    }))
  };
});

export const completeMissionAction = withActionLogging(
  "completeMissionAction",
  async (formData: FormData): Promise<void> => {
  const rawMissionId = formData.get("missionId");
  // Validar que el campo sea un string con formato de ID valido
  const parsed = z.string().min(1).max(64).safeParse(rawMissionId);
  if (!parsed.success) return;

  const member = await getSessionMember();
  if (!member) return;

  const result = await completeMemberMission(member.id, member.tenantId, parsed.data);
  if (!result.success) return;

  await evaluateAndAwardStreak(member.id, member.tenantId);
  await Promise.all([
    evaluateAndAwardBadges(member.id, member.tenantId),
    evaluateAndAwardTitles(member.id, member.tenantId)
  ]);

  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/profile");
}
);
