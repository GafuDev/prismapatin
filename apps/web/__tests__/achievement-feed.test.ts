/**
 * apps/web/__tests__/achievement-feed.test.ts
 *
 * Suite de pruebas para Muro de Logros v2.0 (Fase 7):
 * 1. Post generado: emitIfMilestone genera un post para trigger válido.
 * 2. Trigger fuera de whitelist rechazado: tipos o badges no permitidos retornan null.
 * 3. Toggle reacción: agrega reacción si no existe, la elimina si ya existía.
 * 4. Rate limit: bloquea con RATE_LIMITED al superar 30 req/min por miembro.
 * 5. Soft-delete invisible: getFeedPostsAction filtra posts eliminados lógicamente.
 * 6. Cross-tenant bloqueado: impide consultar o reaccionar a posts de otro tenant.
 * 7. Seed funcional: seedAchievementFeed crea exitosamente publicación inicial.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { emitIfMilestone } from "../services/gamification/feed-service";
import { getFeedPostsAction, toggleReactionAction } from "../app/actions/feed-actions";
import { seedAchievementFeed } from "../../../packages/db/prisma/seeds/feed-seed";
import { prisma } from "@repo/db";
import * as rateLimitModule from "../lib/rate-limit";

vi.mock("@repo/db", () => ({
  prisma: {
    member: { findUnique: vi.fn(), findFirst: vi.fn() },
    tenant: { findFirst: vi.fn() },
    achievementPost: { create: vi.fn(), findMany: vi.fn(), findFirst: vi.fn() },
    reaction: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() }
  }
}));
vi.mock("../lib/push", () => ({ sendPushToMember: vi.fn().mockResolvedValue({ sent: 0, failed: 0 }) }));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn().mockResolvedValue({
    user: { id: "user-1", role: "COACH", tenantId: "tenant-1" }
  })
}));

vi.mock("@repo/auth", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

describe("Fase 7 — Muro de Logros v2.0", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(rateLimitModule, "rateLimit").mockResolvedValue({
      success: true,
      limit: 30,
      remaining: 29,
      reset: Date.now() + 60000
    });
  });

  it("1. post generado — emite publicación para trigger e insignia permitida", async () => {
    vi.mocked(prisma.member.findUnique).mockResolvedValue({ tenantId: "tenant-1" } as never);
    vi.mocked(prisma.achievementPost.create).mockResolvedValue({
      id: "post-1",
      title: "¡Insignia Prisma!"
    } as never);

    const res = await emitIfMilestone("member-1", {
      type: "BADGE_UNLOCKED",
      badgeId: "prisma",
      title: "¡Insignia Prisma!",
      icon: "💎"
    });

    expect(res).not.toBeNull();
    expect(prisma.achievementPost.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ tenantId: "tenant-1" }) })
    );
  });

  it("2. trigger fuera de whitelist rechazado — ignora eventos no autorizados", async () => {
    // Tipo no permitido
    const invalidType = await emitIfMilestone("member-1", {
      type: "XP_GAINED" as never,
      title: "Puntos ganados",
      icon: "⭐"
    });
    expect(invalidType).toBeNull();

    // Insignia no permitida en whitelist
    const invalidBadge = await emitIfMilestone("member-1", {
      type: "BADGE_UNLOCKED",
      badgeId: "insignia-no-oficial",
      title: "No permitida",
      icon: "❌"
    });
    expect(invalidBadge).toBeNull();
    expect(prisma.achievementPost.create).not.toHaveBeenCalled();
  });

  it("3. toggle reacción — alterna adición y remoción de reacciones", async () => {
    vi.mocked(prisma.member.findFirst).mockResolvedValue({ id: "m-1" } as never);
    vi.mocked(prisma.achievementPost.findFirst).mockResolvedValue({ id: "p-1" } as never);

    // Agregar reacción
    vi.mocked(prisma.reaction.findUnique).mockResolvedValue(null);
    const added = await toggleReactionAction("p-1", "HEART");
    expect(added.success).toBe(true);
    expect(added.data?.toggled).toBe(true);
    expect(prisma.reaction.create).toHaveBeenCalled();

    // Remover reacción existente del mismo tipo
    vi.mocked(prisma.reaction.findUnique).mockResolvedValue({ id: "rx-1", type: "HEART" } as never);
    const removed = await toggleReactionAction("p-1", "HEART");
    expect(removed.success).toBe(true);
    expect(removed.data?.toggled).toBe(false);
    expect(prisma.reaction.delete).toHaveBeenCalled();
  });

  it("4. rate limit — bloquea con RATE_LIMITED al exceder 30 req/min", async () => {
    vi.mocked(prisma.member.findFirst).mockResolvedValue({ id: "m-1" } as never);
    vi.spyOn(rateLimitModule, "rateLimit").mockResolvedValue({
      success: false,
      limit: 30,
      remaining: 0,
      reset: Date.now() + 60000
    });

    const res = await toggleReactionAction("p-1", "FIRE");
    expect(res.success).toBe(false);
    expect(res.error).toBe("RATE_LIMITED");
  });

  it("5. soft-delete invisible — filtra publicaciones con deletedAt", async () => {
    vi.mocked(prisma.achievementPost.findMany).mockResolvedValue([]);
    await getFeedPostsAction();

    expect(prisma.achievementPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ tenantId: "tenant-1", deletedAt: null })
      })
    );
  });

  it("6. cross-tenant bloqueado — no permite reaccionar a posts de otro club", async () => {
    vi.mocked(prisma.member.findFirst).mockResolvedValue({ id: "m-1" } as never);
    vi.mocked(prisma.achievementPost.findFirst).mockResolvedValue(null);

    const res = await toggleReactionAction("post-otro-tenant", "APPLAUSE");
    expect(res.success).toBe(false);
    expect(res.error).toBe("POST_NOT_FOUND");
  });

  it("7. seed funcional — genera post de prueba con reacciones iniciales", async () => {
    vi.mocked(prisma.tenant.findFirst).mockResolvedValue({ id: "t-1" } as never);
    vi.mocked(prisma.member.findFirst).mockResolvedValue({ id: "m-1" } as never);
    vi.mocked(prisma.achievementPost.create).mockResolvedValue({ id: "seed-p-1" } as never);

    const seeded = await seedAchievementFeed();
    expect(seeded).not.toBeNull();
    expect(prisma.achievementPost.create).toHaveBeenCalled();
  });
});

