/**
 * plans.test.ts — Pruebas unitarias para configuración y guards de planes.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "@repo/db";
import { getPlanLimits, formatLimit, PLAN_LIMITS } from "../lib/plans";
import {
  canCreateMember,
  canCreateMission,
  canCreateExternalLink,
} from "../lib/plan-guard";

vi.mock("@repo/db", () => ({
  prisma: {
    tenant: { findUniqueOrThrow: vi.fn() },
    member: { count: vi.fn() },
    mission: { count: vi.fn() },
    season: { count: vi.fn() },
    externalLink: { count: vi.fn() },
  },
}));

describe("Configuración de planes (plans.ts)", () => {
  it("1. getPlanLimits(BASIC) retorna límites BASIC", () => {
    const limits = getPlanLimits("BASIC");
    expect(limits.maxMembers).toBe(10);
    expect(limits.maxDailyMissions).toBe(2);
    expect(limits.maxWeeklyMissions).toBe(1);
    expect(limits.maxMonthlyTrainings).toBe(2);
    expect(limits.maxSeasons).toBe(1);
    expect(limits.allowsExternalLinks).toBe(false);
    expect(limits.allowsClubBranding).toBe(false);
    expect(limits.allowsFederationModule).toBe(false);
    expect(limits.allowsAdvancedMetrics).toBe(false);
    expect(limits.priceCLP).toBe(0);
  });

  it("2. getPlanLimits(FEDERATED) retorna Infinity en campos ilimitados", () => {
    const limits = getPlanLimits("FEDERATED");
    expect(limits.maxMembers).toBe(Infinity);
    expect(limits.maxDailyMissions).toBe(Infinity);
    expect(limits.maxWeeklyMissions).toBe(Infinity);
    expect(limits.maxMonthlyTrainings).toBe(Infinity);
    expect(limits.maxSeasons).toBe(Infinity);
    expect(limits.allowsExternalLinks).toBe(true);
    expect(limits.allowsClubBranding).toBe(true);
    expect(limits.allowsFederationModule).toBe(true);
    expect(limits.allowsAdvancedMetrics).toBe(true);
  });

  it("3. getPlanLimits aplica override correctamente", () => {
    const override = { maxMembers: 15, allowsExternalLinks: true };
    const limits = getPlanLimits("BASIC", override);
    expect(limits.maxMembers).toBe(15);
    expect(limits.allowsExternalLinks).toBe(true);
    expect(limits.maxDailyMissions).toBe(PLAN_LIMITS.BASIC.maxDailyMissions);
  });

  it("4. formatLimit(Infinity) retorna '∞'", () => {
    expect(formatLimit(Infinity)).toBe("∞");
    expect(formatLimit(10)).toBe("10");
  });
});

describe("Plan Guard enforcement (plan-guard.ts)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("5. canCreateMember bloquea si alcanzó límite BASIC (10)", async () => {
    vi.mocked(prisma.tenant.findUniqueOrThrow).mockResolvedValueOnce({
      plan: "BASIC",
      limitsOverride: null,
    } as never);
    vi.mocked(prisma.member.count).mockResolvedValueOnce(10);

    const result = await canCreateMember("tenant-1");
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("Límite de 10 deportistas alcanzado");
    expect(result.used).toBe(10);
    expect(result.limit).toBe(10);
  });

  it("6. canCreateMember permite si hay espacio", async () => {
    vi.mocked(prisma.tenant.findUniqueOrThrow).mockResolvedValueOnce({
      plan: "BASIC",
      limitsOverride: null,
    } as never);
    vi.mocked(prisma.member.count).mockResolvedValueOnce(5);

    const result = await canCreateMember("tenant-1");
    expect(result.allowed).toBe(true);
    expect(result.used).toBe(5);
    expect(result.limit).toBe(10);
  });

  it("7. canCreateMission('DAILY') bloquea si alcanzó límite", async () => {
    vi.mocked(prisma.tenant.findUniqueOrThrow).mockResolvedValueOnce({
      plan: "BASIC",
      limitsOverride: null,
    } as never);
    vi.mocked(prisma.mission.count).mockResolvedValueOnce(2);

    const result = await canCreateMission("tenant-1", "DAILY");
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("Límite de 2 misiones diarias alcanzado");
    expect(result.used).toBe(2);
    expect(result.limit).toBe(2);
  });

  it("8. canCreateExternalLink bloquea en BASIC (no permite links)", async () => {
    vi.mocked(prisma.tenant.findUniqueOrThrow).mockResolvedValueOnce({
      plan: "BASIC",
      limitsOverride: null,
    } as never);

    const result = await canCreateExternalLink("tenant-1");
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("Tu plan actual no permite enlaces externos");
  });
});
