/**
 * plan-enforcement.test.ts — Pruebas unitarias para enforcement de planes en Server Actions.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { createMemberAction } from "../app/actions/member-actions";
import { createMissionAction } from "../app/actions/mission-manage-actions";
import { createSeasonAction } from "../app/actions/season-manage-actions";
import { createLinkAction } from "../app/actions/link-actions";
import {
  canCreateMember,
  canCreateMission,
  canCreateSeason,
  canCreateExternalLink,
} from "../lib/plan-guard";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    member: { create: vi.fn(), count: vi.fn() },
    mission: { create: vi.fn(), findFirst: vi.fn() },
    season: { create: vi.fn() },
    externalLink: { create: vi.fn() },
    user: { findFirst: vi.fn(), create: vi.fn() },
  },
}));

vi.mock("../lib/plan-guard", () => ({
  canCreateMember: vi.fn(),
  canCreateMission: vi.fn(),
  canCreateSeason: vi.fn(),
  canCreateExternalLink: vi.fn(),
}));

function buildMemberFormData(): FormData {
  const formData = new FormData();
  formData.set("firstName", "Valentina");
  formData.set("lastName", "Pérez");
  formData.set("level", "1");
  formData.set("birthDate", "2010-05-15");
  formData.set("guardianEmail", "tutor@patin.cl");
  return formData;
}

describe("Plan enforcement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "u-owner", role: "OWNER", tenantId: "t1" },
    } as unknown as Session);
  });

  it("1. createMemberAction bloquea si límite alcanzado", async () => {
    vi.mocked(canCreateMember).mockResolvedValueOnce({
      allowed: false,
      reason: "Límite de 10 deportistas alcanzado.",
      used: 10,
      limit: 10,
    });

    const result = await createMemberAction({}, buildMemberFormData());
    expect(result.error).toBe("PLAN_LIMIT_REACHED");
    expect(result.used).toBe(10);
    expect(result.limit).toBe(10);
    expect(prisma.member.create).not.toHaveBeenCalled();
  });

  it("2. createMemberAction permite si hay espacio", async () => {
    vi.mocked(canCreateMember).mockResolvedValueOnce({
      allowed: true,
      used: 5,
      limit: 10,
    });
    vi.mocked(prisma.member.create).mockResolvedValueOnce({
      id: "m-new",
    } as never);

    const result = await createMemberAction({}, buildMemberFormData());
    expect(result.success).toBe(true);
    expect(prisma.member.create).toHaveBeenCalled();
  });

  it("3. createMissionAction bloquea DAILY si límite alcanzado", async () => {
    vi.mocked(canCreateMission).mockResolvedValueOnce({
      allowed: false,
      reason: "Límite de 2 misiones diarias alcanzado.",
      used: 2,
      limit: 2,
    });

    const result = await createMissionAction({
      name: "Trompo bajo",
      description: "3 vueltas",
      type: "DAILY",
      xpReward: 30,
    });

    expect(result.error).toBe("PLAN_LIMIT_REACHED");
    expect(result.used).toBe(2);
    expect(result.limit).toBe(2);
    expect(prisma.mission.create).not.toHaveBeenCalled();
  });

  it("4. createMissionAction permite SPECIAL aunque DAILY esté lleno", async () => {
    vi.mocked(canCreateMission).mockResolvedValueOnce({ allowed: true });
    vi.mocked(prisma.mission.create).mockResolvedValueOnce({
      id: "ms-special",
    } as never);

    const result = await createMissionAction({
      name: "Gala de Verano",
      description: "Presentación de fin de año",
      type: "SPECIAL",
      xpReward: 100,
    });

    expect(result.success).toBe(true);
    expect(prisma.mission.create).toHaveBeenCalled();
  });

  it("5. createSeasonAction bloquea si límite alcanzado", async () => {
    vi.mocked(canCreateSeason).mockResolvedValueOnce({
      allowed: false,
      reason: "Límite de 1 temporada alcanzado.",
      used: 1,
      limit: 1,
    });

    const result = await createSeasonAction({
      name: "Temporada 2026",
      startsAt: "2026-03-01",
      endsAt: "2026-11-30",
    });

    expect(result.error).toBe("PLAN_LIMIT_REACHED");
    expect(result.used).toBe(1);
    expect(result.limit).toBe(1);
    expect(prisma.season.create).not.toHaveBeenCalled();
  });

  it("6. createLinkAction bloquea en BASIC (no permite links)", async () => {
    vi.mocked(canCreateExternalLink).mockResolvedValueOnce({
      allowed: false,
      reason: "Tu plan actual no permite enlaces externos.",
    });

    const result = await createLinkAction({
      name: "Rutina Flexibilidad",
      url: "https://youtube.com/watch?v=123",
      category: "PF",
    });

    expect(result.error).toBe("PLAN_LIMIT_REACHED");
    expect(prisma.externalLink.create).not.toHaveBeenCalled();
  });
});
