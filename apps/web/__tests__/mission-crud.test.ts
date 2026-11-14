import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import {
  createMissionAction,
  toggleMissionAction,
  deleteMissionAction
} from "../app/actions/mission-manage-actions";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn()
}));

vi.mock("@repo/auth", () => ({
  authOptions: {}
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn()
}));

vi.mock("../lib/plan-guard", () => ({
  canCreateMission: vi.fn().mockResolvedValue({ allowed: true }),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    mission: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe("CRUD Misiones (Coach/Admin/Owner)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. createMissionAction rechaza usuarios MEMBER y permite a COACH crear misiones", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" }
    } as unknown as Session);

    const resMember = await createMissionAction({
      name: "Trompo bajo",
      description: "3 vueltas",
      type: "DAILY",
      xpReward: 30
    });
    expect(resMember.success).toBe(false);
    expect(resMember.error).toBe("UNAUTHORIZED");

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" }
    } as unknown as Session);

    vi.mocked(prisma.mission.create).mockResolvedValueOnce({
      id: "m-1",
      name: "Trompo bajo",
      tenantId: "t-1"
    } as unknown as Awaited<ReturnType<typeof prisma.mission.create>>);

    const resCoach = await createMissionAction({
      name: "Trompo bajo",
      description: "3 vueltas",
      type: "DAILY",
      xpReward: 30
    });
    expect(resCoach.success).toBe(true);
    expect(prisma.mission.create).toHaveBeenCalled();
  });

  it("2. toggleMissionAction invierte el estado isActive de la misión", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN", tenantId: "t-1" }
    } as unknown as Session);

    vi.mocked(prisma.mission.findFirst).mockResolvedValueOnce({
      id: "m-1",
      tenantId: "t-1",
      isActive: true
    } as unknown as Awaited<ReturnType<typeof prisma.mission.findFirst>>);

    vi.mocked(prisma.mission.update).mockResolvedValueOnce({
      id: "m-1",
      isActive: false
    } as unknown as Awaited<ReturnType<typeof prisma.mission.update>>);

    const res = await toggleMissionAction("m-1");
    expect(res.success).toBe(true);
    expect(prisma.mission.update).toHaveBeenCalledWith({
      where: { id: "m-1" },
      data: { isActive: false }
    });
  });

  it("3. deleteMissionAction elimina la misión con aislamiento de tenant", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-1" }
    } as unknown as Session);

    const res = await deleteMissionAction("m-1");
    expect(res.success).toBe(true);
    expect(prisma.mission.delete).toHaveBeenCalledWith({
      where: { id: "m-1", tenantId: "t-1" }
    });
  });
});
