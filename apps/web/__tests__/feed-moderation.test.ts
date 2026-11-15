/**
 * apps/web/__tests__/feed-moderation.test.ts
 *
 * Suite de pruebas para Moderación de Feed (Fase 7.5):
 * 1. Coach oculta: coach autorizado oculta post exitosamente (soft-delete).
 * 2. Patinadora FORBIDDEN: miembro sin permisos de moderación es rechazado con FORBIDDEN.
 * 3. Post oculto invisible: getFeedPostsAction filtra posts marcados con deletedAt.
 * 4. ModerationLog creado: valida registro inmutable con tenantId, postId, actionById y razón.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { hidePostAction } from "../app/actions/moderation-actions";
import { getFeedPostsAction } from "../app/actions/feed-actions";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";

vi.mock("@repo/db", () => ({
  prisma: {
    achievementPost: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn()
    },
    moderationLog: {
      create: vi.fn()
    },
    $transaction: vi.fn().mockImplementation((promises) => Promise.all(promises))
  }
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn()
}));

vi.mock("@repo/auth", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

describe("Fase 7.5 — Moderación de Feed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. coach oculta — ejecuta soft-delete y registra acción", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "coach-1", role: "COACH", tenantId: "tenant-1" }
    });
    vi.mocked(prisma.achievementPost.findFirst).mockResolvedValue({
      id: "post-1",
      tenantId: "tenant-1",
      deletedAt: null
    } as never);

    const res = await hidePostAction("post-1", "Contenido duplicado");

    expect(res.success).toBe(true);
    expect(prisma.achievementPost.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "post-1" },
        data: expect.objectContaining({ deletedAt: expect.any(Date) })
      })
    );
  });

  it("2. patinadora FORBIDDEN — usuario con rol MEMBER es rechazado", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "member-user", role: "MEMBER", tenantId: "tenant-1" }
    });

    const res = await hidePostAction("post-1", "Intento no autorizado");

    expect(res.success).toBe(false);
    expect(res.error).toBe("FORBIDDEN");
    expect(prisma.achievementPost.update).not.toHaveBeenCalled();
    expect(prisma.moderationLog.create).not.toHaveBeenCalled();
  });

  it("3. post oculto invisible — getFeedPostsAction filtra posts con deletedAt", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "user-1", role: "MEMBER", tenantId: "tenant-1" }
    });
    vi.mocked(prisma.achievementPost.findMany).mockResolvedValue([]);

    await getFeedPostsAction();

    expect(prisma.achievementPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          tenantId: "tenant-1",
          deletedAt: null
        })
      })
    );
  });

  it("4. ModerationLog creado — garantiza persistencia del log de auditoría inmutable", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "admin-1", role: "ADMIN", tenantId: "tenant-1" }
    });
    vi.mocked(prisma.achievementPost.findFirst).mockResolvedValue({
      id: "post-99",
      tenantId: "tenant-1",
      deletedAt: null
    } as never);

    await hidePostAction("post-99", "Infracción de normas");

    expect(prisma.moderationLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: "tenant-1",
          postId: "post-99",
          actionById: "admin-1",
          reason: "Infracción de normas"
        })
      })
    );
  });
});

