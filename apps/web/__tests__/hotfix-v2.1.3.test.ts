/**
 * hotfix-v2.1.3.test.ts — Pruebas para HOTFIX v2.1.3 (Feed LEVEL_UP + Ruta Member Entrenamientos)
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { emitIfMilestone, isValidMilestone } from "../services/gamification/feed-service";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    member: {
      findUnique: vi.fn(),
    },
    achievementPost: {
      create: vi.fn(),
    },
  },
}));

vi.mock("@repo/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("HOTFIX v2.1.3 — Feed LEVEL_UP + Ruta Member Entrenamientos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. emitIfMilestone con type: 'LEVEL_UP' crea AchievementPost", async () => {
    vi.mocked(prisma.member.findUnique).mockResolvedValueOnce({
      tenantId: "tenant-123",
    } as never);

    vi.mocked(prisma.achievementPost.create).mockResolvedValueOnce({
      id: "post-1",
      tenantId: "tenant-123",
      memberId: "member-1",
      type: "LEVEL_UP",
      title: "¡Nivel 2 alcanzado!",
      subtitle: "Has ascendido al nivel 2. ¡Sigue entrenando!",
      icon: "⭐",
      createdAt: new Date(),
    } as never);

    const post = await emitIfMilestone("member-1", {
      type: "LEVEL_UP",
      title: "¡Nivel 2 alcanzado!",
      subtitle: "Has ascendido al nivel 2. ¡Sigue entrenando!",
      icon: "⭐",
    });

    expect(prisma.member.findUnique).toHaveBeenCalledWith({
      where: { id: "member-1" },
      select: { tenantId: true },
    });

    expect(prisma.achievementPost.create).toHaveBeenCalledWith({
      data: {
        tenantId: "tenant-123",
        memberId: "member-1",
        type: "LEVEL_UP",
        title: "¡Nivel 2 alcanzado!",
        subtitle: "Has ascendido al nivel 2. ¡Sigue entrenando!",
        icon: "⭐",
      },
    });

    expect(post).not.toBeNull();
    expect(post?.type).toBe("LEVEL_UP");
  });

  it("2. isValidMilestone rechaza type: 'FAKE_EVENT' (trigger fuera de whitelist)", () => {
    const isValid = isValidMilestone({
      type: "FAKE_EVENT" as never,
      title: "Fake Title",
      icon: "❓",
    });

    expect(isValid).toBe(false);
  });

  it("3. isValidMilestone acepta badgeId: 'Dedicación' (con tilde) por normalización NFD", () => {
    const isValid = isValidMilestone({
      type: "BADGE_UNLOCKED",
      badgeId: "Dedicación",
      title: "¡Nueva Insignia: Dedicación!",
      icon: "⭐",
    });

    expect(isValid).toBe(true);
  });
});
