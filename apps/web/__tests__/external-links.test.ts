import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import {
  getTenantLinksAction,
  createLinkAction,
  toggleLinkAction,
  deleteLinkAction
} from "../app/actions/link-actions";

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
  canCreateExternalLink: vi.fn().mockResolvedValue({ allowed: true }),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    externalLink: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn()
    }
  }
}));

describe("Links Externos de Entrenamiento", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. getTenantLinksAction filtra solo enlaces activos para MEMBER y todos para COACH", async () => {
    // Caso MEMBER: solo activos
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" }
    } as unknown as Session);

    vi.mocked(prisma.externalLink.findMany).mockResolvedValueOnce([
      { id: "l-1", name: "Flexibilidad", isActive: true }
    ] as unknown as Awaited<ReturnType<typeof prisma.externalLink.findMany>>);

    const resMember = await getTenantLinksAction();
    expect(resMember.success).toBe(true);
    expect(prisma.externalLink.findMany).toHaveBeenCalledWith({
      where: { tenantId: "t-1", isActive: true },
      orderBy: { createdAt: "desc" }
    });

    // Caso COACH: todos los enlaces
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" }
    } as unknown as Session);

    vi.mocked(prisma.externalLink.findMany).mockResolvedValueOnce([
      { id: "l-1", name: "Flexibilidad", isActive: true },
      { id: "l-2", name: "Borrador", isActive: false }
    ] as unknown as Awaited<ReturnType<typeof prisma.externalLink.findMany>>);

    const resCoach = await getTenantLinksAction();
    expect(resCoach.success).toBe(true);
    expect(prisma.externalLink.findMany).toHaveBeenCalledWith({
      where: { tenantId: "t-1" },
      orderBy: { createdAt: "desc" }
    });
  });

  it("2. createLinkAction valida formato de URL obligatoria", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" }
    } as unknown as Session);

    const res = await createLinkAction({
      name: "Enlace roto",
      url: "no-es-una-url",
      category: "PF"
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("URL válida");
    expect(prisma.externalLink.create).not.toHaveBeenCalled();
  });

  it("3. toggleLinkAction y deleteLinkAction requieren rol de gestión", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" }
    } as unknown as Session);

    const resToggle = await toggleLinkAction("l-1");
    expect(resToggle.success).toBe(false);
    expect(resToggle.error).toBe("UNAUTHORIZED");

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" }
    } as unknown as Session);

    const resDelete = await deleteLinkAction("l-1");
    expect(resDelete.success).toBe(false);
    expect(resDelete.error).toBe("UNAUTHORIZED");
  });
});
