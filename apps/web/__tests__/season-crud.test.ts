import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { createSeasonAction } from "../app/actions/season-manage-actions";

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
  canCreateSeason: vi.fn().mockResolvedValue({ allowed: true }),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    season: {
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe("CRUD Temporadas (Admin/Owner)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. createSeasonAction rechaza a COACH y MEMBER (solo ADMIN/OWNER)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" }
    } as unknown as Session);

    const resCoach = await createSeasonAction({
      name: "Clausura 2026",
      startsAt: "2026-08-01",
      endsAt: "2026-12-15"
    });

    expect(resCoach.success).toBe(false);
    expect(resCoach.error).toBe("UNAUTHORIZED");
    expect(prisma.season.create).not.toHaveBeenCalled();
  });

  it("2. createSeasonAction valida que la fecha de término sea posterior al inicio", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN", tenantId: "t-1" }
    } as unknown as Session);

    const res = await createSeasonAction({
      name: "Temporada Inválida",
      startsAt: "2026-12-01",
      endsAt: "2026-06-01"
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("posterior al inicio");
    expect(prisma.season.create).not.toHaveBeenCalled();
  });

  it("3. createSeasonAction guarda la temporada para rol ADMIN con fechas válidas", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN", tenantId: "t-1" }
    } as unknown as Session);

    vi.mocked(prisma.season.create).mockResolvedValueOnce({
      id: "s-1",
      name: "Apertura 2026",
      tenantId: "t-1"
    } as unknown as Awaited<ReturnType<typeof prisma.season.create>>);

    const res = await createSeasonAction({
      name: "Apertura 2026",
      description: "Temporada inicial del año",
      startsAt: "2026-03-01",
      endsAt: "2026-07-31"
    });

    expect(res.success).toBe(true);
    expect(prisma.season.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: "Apertura 2026",
        tenantId: "t-1"
      })
    });
  });
});
