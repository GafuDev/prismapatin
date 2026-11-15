/**
 * blog.test.ts — Pruebas unitarias para CRUD y logica de Blog.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import {
  createPostAction,
  togglePublishAction,
  slugify,
} from "../app/actions/blog-actions";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    post: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe("V2.10 Blog CRUD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. createPostAction requiere OWNER/ADMIN", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" },
    } as unknown as Session);

    const res = await createPostAction({
      title: "Nuevo Post",
      content: "Contenido de prueba con mas de diez caracteres.",
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("FORBIDDEN");
    expect(prisma.post.create).not.toHaveBeenCalled();
  });

  it("2. slugify genera slugs limpios y normalizados", async () => {
    const slug1 = await slugify("¡Hola Mundo! Patinaje Artístico 2026");
    expect(slug1).toBe("hola-mundo-patinaje-artistico-2026");

    const slug2 = await slugify("Noticias & Eventos: @Club");
    expect(slug2).toBe("noticias-eventos-club");
  });

  it("3. togglePublishAction cambia published y publishedAt", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.post.findFirst).mockResolvedValueOnce({
      id: "p-1",
      tenantId: "t-1",
      published: false,
      slug: "post-ejemplo",
    } as unknown as Awaited<ReturnType<typeof prisma.post.findFirst>>);

    vi.mocked(prisma.post.update).mockResolvedValueOnce({
      id: "p-1",
      published: true,
      publishedAt: new Date(),
    } as unknown as Awaited<ReturnType<typeof prisma.post.update>>);

    const res = await togglePublishAction("p-1");
    expect(res.success).toBe(true);
    expect(res.published).toBe(true);
    expect(prisma.post.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "p-1" },
        data: expect.objectContaining({
          published: true,
          publishedAt: expect.any(Date),
        }),
      })
    );
  });
});
