/**
 * mission-runner.test.ts — Pruebas unitarias para Mission Runner Server Actions.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { startMissionAction, finishMissionAction } from "../app/actions/mission-runner-actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    member: { findFirst: vi.fn() },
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

describe("V2.12C Mission Runner Timer Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. startMissionAction bloquea si exercises.length === 0 (MISSION_HAS_NO_EXERCISES)", async () => {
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
      isActive: true,
      exercises: [],
    } as unknown as Awaited<ReturnType<typeof prisma.mission.findFirst>>);

    const res = await startMissionAction("m-1");
    expect(res.success).toBe(false);
    expect(res.error).toBe("MISSION_HAS_NO_EXERCISES");
  });

  it("2. startMissionAction retorna alreadyStarted: true si MemberMission tiene startedAt y no completedAt", async () => {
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
      exercises: [{ id: "me-1" }],
    } as unknown as Awaited<ReturnType<typeof prisma.mission.findFirst>>);

    const startedDate = new Date("2026-11-15T10:00:00Z");
    vi.mocked(prisma.memberMission.findUnique).mockResolvedValueOnce({
      id: "mm-1",
      startedAt: startedDate,
      completedAt: null,
      totalSeconds: 45,
      seriesCompleted: [{ exerciseId: "ex-1", setIndex: 0 }],
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findUnique>>);

    const res = await startMissionAction("m-1");
    expect(res.success).toBe(true);
    expect(res.alreadyStarted).toBe(true);
    expect(res.memberMissionId).toBe("mm-1");
    expect(res.resumeData?.totalSeconds).toBe(45);
    expect(res.resumeData?.seriesCompleted).toHaveLength(1);
  });

  it("3. finishMissionAction bloquea si NOT_STARTED", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.memberMission.findFirst).mockResolvedValueOnce({
      id: "mm-1",
      startedAt: null,
      completedAt: null,
      mission: { id: "m-1", name: "Test Mission", xpReward: 50 },
      member: { id: "mem-1", tenantId: "t-1" },
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findFirst>>);

    const res = await finishMissionAction("mm-1", 120, []);
    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("NOT_STARTED");
  });

  it("4. finishMissionAction bloquea si ALREADY_COMPLETED", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.memberMission.findFirst).mockResolvedValueOnce({
      id: "mm-1",
      startedAt: new Date("2026-11-15T10:00:00Z"),
      completedAt: new Date("2026-11-15T10:15:00Z"),
      mission: { id: "m-1", name: "Test Mission", xpReward: 50 },
      member: { id: "mem-1", tenantId: "t-1" },
    } as unknown as Awaited<ReturnType<typeof prisma.memberMission.findFirst>>);

    const res = await finishMissionAction("mm-1", 120, []);
    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("ALREADY_COMPLETED");
  });
});
