/**
 * mission-proof.test.ts — Pruebas unitarias para Mission Proof y Review Actions.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  submitMissionProofAction,
  reviewMissionProofAction,
} from "../app/actions/mission-proof-actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { awardSystemPoints } from "../app/actions/gamification-actions";

vi.mock("@repo/db", () => ({
  prisma: {
    member: { findFirst: vi.fn(), findMany: vi.fn() },
    memberMission: { findFirst: vi.fn(), update: vi.fn() },
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("../lib/push", () => ({
  sendPushToMember: vi.fn().mockResolvedValue({ sent: 1, failed: 0 }),
}));

vi.mock("../app/actions/gamification-actions", () => ({
  awardSystemPoints: vi.fn().mockResolvedValue({ success: true, levelUp: false, badges: [] }),
}));

describe("V2.12D Mission Proof foto + Review coach Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. submitMissionProofAction bloquea si mission.requiresProof === false", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-1",
      tenantId: "t-1",
      firstName: "Ana",
      lastName: "Pérez",
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    vi.mocked(prisma.memberMission.findFirst).mockResolvedValueOnce({
      id: "mm-1",
      proofStatus: "PENDING",
      mission: { name: "Misión 1", requiresProof: false },
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findFirst>>);

    const fd = new FormData();
    const res = await submitMissionProofAction("mm-1", fd);
    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("PROOF_NOT_REQUIRED");
  });

  it("2. submitMissionProofAction bloquea si proofStatus === 'APPROVED'", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-1",
      tenantId: "t-1",
      firstName: "Ana",
      lastName: "Pérez",
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    vi.mocked(prisma.memberMission.findFirst).mockResolvedValueOnce({
      id: "mm-1",
      proofStatus: "APPROVED",
      mission: { name: "Misión 1", requiresProof: true },
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findFirst>>);

    const fd = new FormData();
    const res = await submitMissionProofAction("mm-1", fd);
    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("ALREADY_APPROVED");
  });

  it("3. reviewMissionProofAction bloquea si role === 'MEMBER'", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1", role: "MEMBER" },
    } as unknown as Session);

    const res = await reviewMissionProofAction("mm-1", true);
    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("FORBIDDEN");
  });

  it("4. reviewMissionProofAction con approved = false no otorga XP", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", tenantId: "t-1", role: "COACH" },
    } as unknown as Session);

    vi.mocked(prisma.memberMission.findFirst).mockResolvedValueOnce({
      id: "mm-1",
      proofStatus: "SUBMITTED",
      mission: { name: "Salto Axel", xpReward: 50 },
      member: { id: "mem-1", tenantId: "t-1" },
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findFirst>>);

    vi.mocked(prisma.memberMission.update).mockResolvedValueOnce({} as never);

    const res = await reviewMissionProofAction("mm-1", false, "Foto borrosa");
    expect(res.success).toBe(true);
    expect((res as { approved?: boolean }).approved).toBe(false);
    expect(awardSystemPoints).not.toHaveBeenCalled();
    expect(prisma.memberMission.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "mm-1" },
        data: expect.objectContaining({
          proofStatus: "REJECTED",
          reviewNote: "Foto borrosa",
          completedAt: null,
        }),
      })
    );
  });
});
