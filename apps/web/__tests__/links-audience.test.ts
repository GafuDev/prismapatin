/**
 * links-audience.test.ts — Pruebas para Audiencia Selectiva y Asistencia (Fase B.2)
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import {
  getTenantLinksAction,
  createLinkAction,
  markAttendanceAction,
  getMemberAttendancePercentageAction,
} from "../app/actions/link-actions";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("../lib/plan-guard", () => ({
  canCreateExternalLink: vi.fn().mockResolvedValue({ allowed: true }),
}));

vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

vi.mock("@repo/db", () => ({
  prisma: {
    externalLink: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
    group: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    member: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
    },
    memberGroup: {
      findMany: vi.fn(),
      upsert: vi.fn(),
      delete: vi.fn(),
    },
    linkAudience: {
      findMany: vi.fn(),
      create: vi.fn(),
      deleteMany: vi.fn(),
    },
    attendance: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      count: vi.fn(),
    },
  },
}));

describe("Fase B.2 — Links Selectivos y Asistencia", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. getTenantLinksAction con MEMBER retorna solo links con LinkAudience matching (individual o grupo o 'todos')", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", memberId: "mem-1", role: "MEMBER", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.memberGroup.findMany).mockResolvedValueOnce([
      { groupId: "grp-1" },
    ] as never);

    vi.mocked(prisma.externalLink.findMany).mockResolvedValueOnce([
      { id: "l-1", name: "Link Grupal", isActive: true },
    ] as never);

    const res = await getTenantLinksAction();
    expect(res.success).toBe(true);
    expect(prisma.externalLink.findMany).toHaveBeenCalledWith({
      where: {
        tenantId: "t-1",
        isActive: true,
        audiences: {
          some: {
            OR: [
              { memberId: "mem-1" },
              { groupId: { in: ["grp-1"] } },
              { AND: [{ memberId: null }, { groupId: null }] },
            ],
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  });

  it("2. getTenantLinksAction con OWNER retorna todos los links del tenant", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.externalLink.findMany).mockResolvedValueOnce([
      { id: "l-1" },
      { id: "l-2" },
    ] as never);

    const res = await getTenantLinksAction();
    expect(res.success).toBe(true);
    expect(prisma.externalLink.findMany).toHaveBeenCalledWith({
      where: { tenantId: "t-1" },
      orderBy: { createdAt: "desc" },
    });
  });

  it("3. createLinkAction con audience: { mode: 'all' } crea 1 LinkAudience con { memberId: null, groupId: null }", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.externalLink.create).mockResolvedValueOnce({
      id: "link-new",
      name: "Link Global",
    } as never);

    const res = await createLinkAction({
      name: "Link Global",
      url: "https://example.com/video",
      category: "PATIN",
      audience: { mode: "all" },
    });

    expect(res.success).toBe(true);
    expect(prisma.linkAudience.create).toHaveBeenCalledWith({
      data: {
        linkId: "link-new",
        memberId: null,
        groupId: null,
      },
    });
  });

  it("4. markAttendanceAction crea/actualiza Attendance con markedBy = session.user.id y markedVia = 'COACH'", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.externalLink.findFirst).mockResolvedValueOnce({
      id: "link-1",
      tenantId: "t-1",
    } as never);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-1",
      tenantId: "t-1",
    } as never);

    const res = await markAttendanceAction("link-1", "mem-1", "PRESENT");
    expect(res.success).toBe(true);
    expect(prisma.attendance.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { linkId_memberId: { linkId: "link-1", memberId: "mem-1" } },
        create: expect.objectContaining({
          tenantId: "t-1",
          linkId: "link-1",
          memberId: "mem-1",
          status: "PRESENT",
          markedVia: "COACH",
          markedBy: "u-coach",
        }),
        update: expect.objectContaining({
          status: "PRESENT",
          markedVia: "COACH",
          markedBy: "u-coach",
        }),
      })
    );
  });

  it("5. getMemberAttendancePercentageAction retorna present / total * 100 redondeado (ej. 3/4 = 75)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.memberGroup.findMany).mockResolvedValueOnce([
      { groupId: "grp-1" },
    ] as never);

    vi.mocked(prisma.externalLink.findMany).mockResolvedValueOnce([
      { id: "l-1" },
      { id: "l-2" },
      { id: "l-3" },
      { id: "l-4" },
    ] as never);

    vi.mocked(prisma.attendance.count).mockResolvedValueOnce(3 as never);

    const res = await getMemberAttendancePercentageAction("mem-1");
    expect(res).toEqual({
      percentage: 75,
      present: 3,
      total: 4,
    });
  });
});
