/**
 * hotfix-p0.test.ts — Pruebas para Hotfix v2.0.1 (Bugs P0)
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { startMissionAction } from "../app/actions/mission-runner-actions";
import { submitMissionProofAction } from "../app/actions/mission-proof-actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    member: { findFirst: vi.fn(), findMany: vi.fn() },
    mission: { findFirst: vi.fn() },
    memberMission: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
    },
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

vi.mock("../app/actions/gamification-actions", () => ({
  awardSystemPoints: vi.fn().mockResolvedValue({ success: true, levelUp: false, badges: [] }),
}));

vi.mock("../lib/push", () => ({
  sendPushToMember: vi.fn().mockResolvedValue({ sent: 1, failed: 0 }),
}));

describe("HOTFIX v2.0.1 — Bugs críticos P0", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. startMissionAction retorna ALREADY_COMPLETED si proofStatus === APPROVED o completedAt !== null", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-1",
      tenantId: "t-1",
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    vi.mocked(prisma.mission.findFirst).mockResolvedValueOnce({
      id: "m-1",
      tenantId: "t-1",
      type: "DAILY",
      isActive: true,
      exercises: [{ id: "me-1", sets: 3 }],
    } as unknown as Awaited<ReturnType<typeof prisma.mission.findFirst>>);

    vi.mocked(prisma.memberMission.findUnique).mockResolvedValueOnce({
      id: "mm-1",
      completedAt: new Date(),
      proofStatus: "APPROVED",
      startedAt: new Date(),
      totalSeconds: 300,
      seriesCompleted: [],
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findUnique>>);

    const result = await startMissionAction("m-1");
    expect(result).toEqual({ success: false, error: "ALREADY_COMPLETED" });
  });

  it("2. startMissionAction retorna ALREADY_COMPLETED si proofStatus === SUBMITTED", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-1",
      tenantId: "t-1",
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    vi.mocked(prisma.mission.findFirst).mockResolvedValueOnce({
      id: "m-1",
      tenantId: "t-1",
      type: "DAILY",
      isActive: true,
      exercises: [{ id: "me-1", sets: 3 }],
    } as unknown as Awaited<ReturnType<typeof prisma.mission.findFirst>>);

    vi.mocked(prisma.memberMission.findUnique).mockResolvedValueOnce({
      id: "mm-1",
      completedAt: null,
      proofStatus: "SUBMITTED",
      startedAt: new Date(),
      totalSeconds: 200,
      seriesCompleted: [],
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findUnique>>);

    const result = await startMissionAction("m-1");
    expect(result).toEqual({ success: false, error: "ALREADY_COMPLETED" });
  });

  it("3. submitMissionProofAction con buffer > 10MB retorna INVALID_IMAGE", async () => {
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
      mission: { name: "Misión Saltos", requiresProof: true },
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findFirst>>);

    const largeContent = new Uint8Array(11 * 1024 * 1024);
    const largeFile = new File([largeContent], "huge-proof.jpg", { type: "image/jpeg" });
    const formData = new FormData();
    formData.append("file", largeFile);
    formData.append("note", "Prueba imagen grande");

    const result = await submitMissionProofAction("mm-1", formData);
    expect(result).toEqual({ success: false, error: "INVALID_IMAGE" });
  });
});
