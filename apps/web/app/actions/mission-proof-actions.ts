"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import fs from "node:fs/promises";
import path from "node:path";
import { withActionLogging } from "@repo/logger/server";
import { sendPushToMember } from "../../lib/push";
import { awardSystemPoints } from "./gamification-actions";
import { emitMissionCompletedPost } from "../../services/gamification/mission-feed";

export type SubmitProofResult =
  | { success: true; proofUrl: string }
  | { success: false; error: string };

export type ReviewProofResult =
  | { success: true; approved: boolean; levelUp?: boolean; badgesAwarded?: string[] }
  | { success: false; error: string };

function getUploadsDir(): string {
  if (process.env.UPLOADS_DIR) return process.env.UPLOADS_DIR;
  return path.join(process.cwd(), "apps", "web", "public", "uploads");
}

async function processProofImage(input: Buffer): Promise<Buffer | null> {
  if (!input || input.length === 0 || input.length > 10 * 1024 * 1024) return null;
  try {
    const sharpModule = await import("sharp");
    const sharp = sharpModule.default;
    return await sharp(input)
      .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    return null;
  }
}

async function saveProof(buffer: Buffer, tenantId: string, mmId: string): Promise<string> {
  const dir = path.join(getUploadsDir(), "mission-proofs", tenantId);
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, `${mmId}.webp`);
  await fs.writeFile(filePath, buffer);
  return `/uploads/mission-proofs/${tenantId}/${mmId}.webp`;
}

async function notifyCoachesNewProof(tenantId: string, memberName: string, missionName: string) {
  const coaches = await prisma.member.findMany({
    where: { tenantId, user: { role: { in: ["COACH", "ADMIN", "OWNER"] } } },
    select: { id: true },
  });
  for (const coach of coaches) {
    await sendPushToMember(coach.id, {
      title: "Nueva evidencia",
      body: `${memberName} subió evidencia: ${missionName}`,
      url: "/dashboard/training/review",
      tag: "proof-pending",
    }).catch(() => {});
  }
}

async function getMemberForProof(userId: string, tenantId: string) {
  return prisma.member.findFirst({
    where: { userId, tenantId },
    select: { id: true, tenantId: true, firstName: true, lastName: true },
  });
}

async function validateProofMission(mmId: string, memberId: string) {
  const mm = await prisma.memberMission.findFirst({
    where: { id: mmId, memberId },
    include: { mission: { select: { name: true, requiresProof: true } } },
  });
  if (!mm) return { error: "NOT_FOUND" as const };
  if (!mm.mission.requiresProof) return { error: "PROOF_NOT_REQUIRED" as const };
  if (mm.proofStatus === "APPROVED") return { error: "ALREADY_APPROVED" as const };
  return { mm };
}

async function processProofForm(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File)) return { processed: null, note: null, error: "MISSING_FILE" };

  const buffer = Buffer.from(await file.arrayBuffer());
  const processed = await processProofImage(buffer);
  if (!processed) return { processed: null, note: null, error: "INVALID_IMAGE" };

  const rawNote = formData.get("note");
  const note = typeof rawNote === "string" && rawNote.trim() ? rawNote.trim().slice(0, 280) : null;
  return { processed, note, error: null };
}

async function executeSubmitProof(
  memberMissionId: string,
  formData: FormData
): Promise<SubmitProofResult> {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !session.user.id) return { success: false, error: "UNAUTHORIZED" };
    const member = await getMemberForProof(session.user.id, session.user.tenantId);
    if (!member) return { success: false, error: "MEMBER_NOT_FOUND" };
    const { mm, error } = await validateProofMission(memberMissionId, member.id);
    if (error || !mm) return { success: false, error: error ?? "NOT_FOUND" };

    const { processed, note, error: formError } = await processProofForm(formData);
    if (formError || !processed) return { success: false, error: formError ?? "INVALID_IMAGE" };

    const proofUrl = await saveProof(processed, member.tenantId, mm.id);
    await prisma.memberMission.update({
      where: { id: mm.id },
      data: { proofUrl, proofNote: note, proofStatus: "SUBMITTED" },
    });
    await notifyCoachesNewProof(member.tenantId, `${member.firstName} ${member.lastName}`, mm.mission.name);
    revalidatePath("/dashboard/missions");
    revalidatePath("/dashboard/training/review");
    return { success: true, proofUrl };
  } catch {
    return { success: false, error: "INTERNAL_ERROR" };
  }
}

export async function submitMissionProofAction(
  memberMissionId: string,
  formData: FormData
): Promise<SubmitProofResult> {
  return withActionLogging("submitMissionProofAction", () =>
    executeSubmitProof(memberMissionId, formData)
  )();
}

async function getReviewMemberMission(memberMissionId: string, tenantId: string) {
  const mm = await prisma.memberMission.findFirst({
    where: { id: memberMissionId, member: { tenantId } },
    include: { mission: true, member: { select: { id: true, tenantId: true } } },
  });
  if (!mm) return { error: "NOT_FOUND" as const };
  if (mm.proofStatus !== "SUBMITTED") return { error: "INVALID_STATUS" as const };
  return { mm };
}

async function rejectProof(mm: { id: string; mission: { name: string }; member: { id: string } }, reviewerId: string, note?: string) {
  await prisma.memberMission.update({
    where: { id: mm.id },
    data: {
      proofStatus: "REJECTED",
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
      reviewNote: note ?? "Sin razón especificada",
      completedAt: null,
    },
  });
  await sendPushToMember(mm.member.id, {
    title: "Evidencia rechazada",
    body: `"${mm.mission.name}": ${note ?? "Contacta a tu coach"}`,
    url: "/dashboard/missions",
    tag: "proof-rejected",
  }).catch(() => {});
}

async function approveProof(
  mm: {
    id: string;
    totalSeconds: number | null;
    rpe: number | null;
    mission: { name: string; xpReward: number };
    member: { id: string; tenantId: string };
  },
  reviewerId: string,
  note?: string
) {
  await prisma.memberMission.update({
    where: { id: mm.id },
    data: {
      proofStatus: "APPROVED",
      completedAt: new Date(),
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
      reviewNote: note ?? null,
    },
  });
  const result = await awardSystemPoints(
    mm.member.id,
    mm.member.tenantId,
    mm.mission.xpReward,
    `Misión completada (aprobada): ${mm.mission.name}`
  );
  await emitMissionCompletedPost({
    memberId: mm.member.id,
    missionName: mm.mission.name,
    durationSeconds: mm.totalSeconds ?? 0,
    xpReward: mm.mission.xpReward,
    rpe: mm.rpe ?? null,
  }).catch(() => {});
  await sendPushToMember(mm.member.id, {
    title: "¡Misión aprobada! 🎉",
    body: `"${mm.mission.name}" verificada. +${mm.mission.xpReward} XP`,
    url: "/dashboard/missions",
    tag: "proof-approved",
  }).catch(() => {});
  return result;
}

async function handleReviewApproval(
  mm: {
    id: string;
    totalSeconds: number | null;
    rpe: number | null;
    mission: { name: string; xpReward: number };
    member: { id: string; tenantId: string };
  },
  reviewerId: string,
  note?: string
): Promise<ReviewProofResult> {
  const result = await approveProof(mm, reviewerId, note);
  revalidatePath("/dashboard/training/review");
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/profile");
  return {
    success: true,
    approved: true,
    levelUp: (result as { levelUp?: boolean }).levelUp ?? false,
    badgesAwarded: (result as { badges?: string[] }).badges ?? [],
  };
}

async function handleReviewRejection(
  mm: { id: string; mission: { name: string }; member: { id: string } },
  reviewerId: string,
  note?: string
): Promise<ReviewProofResult> {
  await rejectProof(mm, reviewerId, note);
  revalidatePath("/dashboard/training/review");
  revalidatePath("/dashboard/missions");
  return { success: true, approved: false };
}

async function executeReviewProof(
  memberMissionId: string,
  approved: boolean,
  reviewNote?: string
): Promise<ReviewProofResult> {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !session.user.id) return { success: false, error: "UNAUTHORIZED" };
    if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
      return { success: false, error: "FORBIDDEN" };
    }

    const { mm, error } = await getReviewMemberMission(memberMissionId, session.user.tenantId);
    if (error || !mm) return { success: false, error: error ?? "NOT_FOUND" };

    if (!approved) return handleReviewRejection(mm, session.user.id, reviewNote);
    return handleReviewApproval(mm, session.user.id, reviewNote);
  } catch {
    return { success: false, error: "INTERNAL_ERROR" };
  }
}

export async function reviewMissionProofAction(
  memberMissionId: string,
  approved: boolean,
  reviewNote?: string
): Promise<ReviewProofResult> {
  return withActionLogging("reviewMissionProofAction", () =>
    executeReviewProof(memberMissionId, approved, reviewNote)
  )();
}
