/**
 * hotfix-v2.0.3.test.ts — Pruebas para HOTFIX v2.0.3 (Acceso a Settings y Celebraciones)
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { canAccessSettings } from "../lib/permissions";
import { enqueueCelebration, consumeCelebration } from "../lib/celebration-queue";
import { celebrateLevelUp } from "../lib/celebrate";
import confetti from "canvas-confetti";
import { prisma, Prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    member: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
  Prisma: {
    DbNull: "DbNull",
  },
}));

vi.mock("canvas-confetti", () => ({
  default: vi.fn(),
}));

describe("HOTFIX v2.0.3 — Member Settings Access + Feedback de Nivel/Logros", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. canAccessSettings('MEMBER', 'security') === true — matriz explícita, regresión cero", () => {
    expect(canAccessSettings("MEMBER", "security")).toBe(true);
  });

  it("2. canAccessSettings('MEMBER', 'profile') === false — MEMBER no debe entrar a settings/profile", () => {
    expect(canAccessSettings("MEMBER", "profile")).toBe(false);
  });

  it("3. canAccessSettings('COACH', 'account') === true y ('COACH', 'security') === true", () => {
    expect(canAccessSettings("COACH", "account")).toBe(true);
    expect(canAccessSettings("COACH", "security")).toBe(true);
  });

  it("4. enqueueCelebration hace merge correctamente — dos llamadas consecutivas acumulan badges: []", async () => {
    vi.mocked(prisma.member.findUnique).mockResolvedValueOnce({
      pendingCelebration: null,
    } as never);

    await enqueueCelebration("mem-1", {
      levelUp: 2,
      badges: ["badge-1"],
      streak: true,
    });

    expect(prisma.member.update).toHaveBeenLastCalledWith({
      where: { id: "mem-1" },
      data: {
        pendingCelebration: {
          levelUp: 2,
          badges: ["badge-1"],
          streak: true,
        },
      },
    });

    vi.mocked(prisma.member.findUnique).mockResolvedValueOnce({
      pendingCelebration: {
        levelUp: 2,
        badges: ["badge-1"],
        streak: true,
      },
    } as never);

    await enqueueCelebration("mem-1", {
      levelUp: 3,
      badges: ["badge-2"],
      streak: false,
    });

    expect(prisma.member.update).toHaveBeenLastCalledWith({
      where: { id: "mem-1" },
      data: {
        pendingCelebration: {
          levelUp: 3,
          badges: ["badge-1", "badge-2"],
          streak: true,
        },
      },
    });
  });

  it("5. consumeCelebration retorna payload y limpia flag — segunda llamada retorna null", async () => {
    const payload = { levelUp: 4, badges: ["badge-star"], streak: false };

    vi.mocked(prisma.member.findUnique).mockResolvedValueOnce({
      pendingCelebration: payload,
    } as never);

    const first = await consumeCelebration("mem-1");
    expect(first).toEqual(payload);
    expect(prisma.member.update).toHaveBeenCalledWith({
      where: { id: "mem-1" },
      data: { pendingCelebration: Prisma.DbNull },
    });

    vi.mocked(prisma.member.findUnique).mockResolvedValueOnce({
      pendingCelebration: null,
    } as never);

    const second = await consumeCelebration("mem-1");
    expect(second).toBeNull();
  });

  it("6. celebrateLevelUp no lanza si canvas-confetti falla — función resuelve sin throw", () => {
    vi.mocked(confetti).mockImplementation(() => {
      throw new Error("Canvas error or CSP block");
    });

    expect(() => {
      celebrateLevelUp();
    }).not.toThrow();
  });
});
