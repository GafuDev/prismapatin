/**
 * hotfix-v2.1.2.test.ts — Pruebas para HOTFIX v2.1.2 (Hydration, SuperAdmin guards, CSP y Realtime)
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { groupPostsByDay } from "../lib/feed-format";
import { peekCelebration } from "../lib/celebration-queue";
import { consumeCelebrationAction } from "../app/actions/celebration-actions";
import { getGroups } from "../app/actions/groups-actions";
import { getMemberAttendancePercentageAction } from "../app/actions/attendance-actions";
import { useRealtimePoll } from "../lib/use-realtime-poll";
import { prisma, Prisma } from "@repo/db";
import { getServerSession } from "next-auth";

import type * as ReactType from "react";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  usePathname: () => "/dashboard",
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@repo/logger/server", () => ({
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

vi.mock("@repo/db", () => ({
  prisma: {
    group: {
      findMany: vi.fn(),
    },
    member: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    memberGroup: {
      findMany: vi.fn(),
    },
    externalLink: {
      findMany: vi.fn(),
    },
    attendance: {
      count: vi.fn(),
    },
  },
  Prisma: {
    DbNull: "DbNull",
  },
}));

// Mock simple de React hooks para probar useRealtimePoll sin montar todo el DOM
vi.mock("react", async () => {
  const actual = await vi.importActual<typeof ReactType>("react");
  return {
    ...actual,
    useEffect: (fn: () => void) => fn(),
    useTransition: () => [false, (cb: () => void) => cb()],
  };
});

describe("HOTFIX v2.1.2 — Hydration, SuperAdmin guards, CSP y Realtime", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. groupPostsByDay con fecha UTC retorna 'HOY'/'AYER'/formato determinístico", () => {
    const now = new Date("2026-11-21T15:00:00Z");
    const posts = [
      { id: "p1", createdAt: new Date("2026-11-21T10:00:00Z") },
      { id: "p2", createdAt: new Date("2026-11-20T10:00:00Z") },
      { id: "p3", createdAt: new Date("2026-11-15T10:00:00Z") },
    ];

    const grouped = groupPostsByDay(posts, now);
    expect(grouped.length).toBe(3);
    expect(grouped[0]?.label).toBe("HOY");
    expect(grouped[1]?.label).toBe("AYER");
    expect(grouped[2]?.label).not.toBe("HOY");
    expect(grouped[2]?.label).not.toBe("AYER");
    expect(grouped[2]?.label).toContain("15");
  });

  it("2. useRealtimePoll con intervalMs = 0 no registra setInterval", () => {
    const setIntervalSpy = vi.spyOn(global, "setInterval");
    useRealtimePoll({ intervalMs: 0 });
    expect(setIntervalSpy).not.toHaveBeenCalled();
    setIntervalSpy.mockRestore();
  });

  it("3. getGroups con tenantId === null retorna [] sin throw", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: {
        id: "superadmin-1",
        email: "admin@patin.cl",
        role: "ADMIN",
        isSuperAdmin: true,
        tenantId: null,
      },
      expires: "9999",
    } as never);

    const result = await getGroups();
    expect(result).toEqual([]);
    expect(prisma.group.findMany).not.toHaveBeenCalled();
  });

  it("4. getMemberAttendancePercentageAction con total === 0 retorna { percentage: 0, present: 0, total: 0 }", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: {
        id: "user-1",
        tenantId: "tenant-1",
        role: "ADMIN",
        memberId: "mem-1",
      },
      expires: "9999",
    } as never);

    vi.mocked(prisma.memberGroup.findMany).mockResolvedValueOnce([]);
    vi.mocked(prisma.externalLink.findMany).mockResolvedValueOnce([]);

    const result = await getMemberAttendancePercentageAction("mem-1");
    expect(result).toEqual({ percentage: 0, present: 0, total: 0 });
    expect(prisma.attendance.count).not.toHaveBeenCalled();
  });

  it("5. peekCelebration NO borra el flag — prisma.member.update no es llamado", async () => {
    vi.mocked(prisma.member.findUnique).mockResolvedValueOnce({
      pendingCelebration: { levelUp: 3, badges: ["oro"] },
    } as never);

    const celebration = await peekCelebration("mem-1");
    expect(celebration).toEqual({ levelUp: 3, badges: ["oro"] });
    expect(prisma.member.update).not.toHaveBeenCalled();
  });

  it("6. consumeCelebrationAction SÍ borra el flag — prisma.member.update es llamado", async () => {
    vi.mocked(prisma.member.update).mockResolvedValueOnce({} as never);

    const result = await consumeCelebrationAction("mem-1");
    expect(result).toEqual({ success: true });
    expect(prisma.member.update).toHaveBeenCalledWith({
      where: { id: "mem-1" },
      data: { pendingCelebration: Prisma.DbNull },
    });
  });
});
