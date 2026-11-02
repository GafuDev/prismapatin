/**
 * streak-service.test.ts
 *
 * Tests unitarios para getMemberStreak y evaluateAndAwardStreak.
 * Se mockea Prisma para controlar el historial de actividad sin BD real.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mocks ───────────────────────────────────────────────────────────────────
vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() }
}));

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    pointLog: {
      findMany: vi.fn(),
      createMany: vi.fn()
    }
  }
}));

vi.mock("@repo/db", () => ({ prisma: prismaMock }));

vi.mock("../services/gamification/badge-engine", () => ({
  awardSystemBadgeByName: vi.fn().mockResolvedValue(undefined)
}));

import {
  getMemberStreak,
  evaluateAndAwardStreak
} from "../services/gamification/streak-service";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function daysAgo(n: number): Date {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

const MID = "member-1";
const TID = "tenant-1";

beforeEach(() => {
  vi.clearAllMocks();
  prismaMock.pointLog.createMany.mockResolvedValue({ count: 0 });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("getMemberStreak", () => {
  it("returns 0 when no logs", async () => {
    prismaMock.pointLog.findMany.mockResolvedValue([]);
    expect(await getMemberStreak(MID, TID)).toBe(0);
  });

  it("returns 1 for activity only today", async () => {
    prismaMock.pointLog.findMany.mockResolvedValue([{ createdAt: daysAgo(0) }]);
    expect(await getMemberStreak(MID, TID)).toBe(1);
  });

  it("returns 3 for 3 consecutive days", async () => {
    prismaMock.pointLog.findMany.mockResolvedValue([
      { createdAt: daysAgo(0) },
      { createdAt: daysAgo(1) },
      { createdAt: daysAgo(2) }
    ]);
    expect(await getMemberStreak(MID, TID)).toBe(3);
  });

  it("breaks chain: returns 1 when gap exists (today + 3 days ago)", async () => {
    prismaMock.pointLog.findMany.mockResolvedValue([
      { createdAt: daysAgo(0) },
      { createdAt: daysAgo(3) }
    ]);
    expect(await getMemberStreak(MID, TID)).toBe(1);
  });

  it("grace period: activity only yesterday still counts as active streak", async () => {
    prismaMock.pointLog.findMany.mockResolvedValue([
      { createdAt: daysAgo(1) },
      { createdAt: daysAgo(2) }
    ]);
    // No activity today → cursor backs up to yesterday → streak = 2
    expect(await getMemberStreak(MID, TID)).toBe(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("evaluateAndAwardStreak", () => {
  it("creates PointLog entries for the 3-day threshold when not yet rewarded", async () => {
    prismaMock.pointLog.findMany
      .mockResolvedValueOnce([
        { createdAt: daysAgo(0) },
        { createdAt: daysAgo(1) },
        { createdAt: daysAgo(2) }
      ])
      .mockResolvedValueOnce([]);

    const result = await evaluateAndAwardStreak(MID, TID);

    expect(result.currentDays).toBe(3);
    expect(result.rewarded).toContain(3);
    expect(prismaMock.pointLog.createMany).toHaveBeenCalledOnce();
    
    const call = prismaMock.pointLog.createMany.mock.calls[0]?.[0];
    expect(call).toBeDefined();
    expect(call?.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ reason: "Racha alcanzada: 3 dias", points: 20 })
      ])
    );
  });

  it("does NOT award again if reward already exists", async () => {
    prismaMock.pointLog.findMany
      .mockResolvedValueOnce([
        { createdAt: daysAgo(0) },
        { createdAt: daysAgo(1) },
        { createdAt: daysAgo(2) }
      ])
      .mockResolvedValueOnce([{ reason: "Racha alcanzada: 3 dias" }]);

    const result = await evaluateAndAwardStreak(MID, TID);

    expect(result.rewarded).toHaveLength(0);
    expect(prismaMock.pointLog.createMany).not.toHaveBeenCalled();
  });

  it("returns rewarded=[] and no createMany when streak < 3", async () => {
    prismaMock.pointLog.findMany.mockResolvedValue([{ createdAt: daysAgo(0) }]);

    const result = await evaluateAndAwardStreak(MID, TID);

    expect(result.currentDays).toBe(1);
    expect(result.rewarded).toHaveLength(0);
    expect(prismaMock.pointLog.createMany).not.toHaveBeenCalled();
  });
});