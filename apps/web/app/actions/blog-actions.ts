"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";

// Schema de validacion para articulos del blog (sin export)
const postInputSchema = z.object({
  title: z.string().min(3).max(200),
  excerpt: z.string().max(300).optional().or(z.literal("")),
  content: z.string().min(10).max(50000),
  coverColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

type PostInput = z.infer<typeof postInputSchema>;

// Genera un slug normalizado en base al titulo
export async function slugify(title: string): Promise<string> {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

// Genera un slug unico dentro del tenant
async function generateUniqueSlug(title: string, tenantId: string): Promise<string | null> {
  const base = (await slugify(title)) || "post";
  let slug = base;
  let attempt = 0;
  while (await prisma.post.findFirst({ where: { slug, tenantId } })) {
    attempt++;
    slug = `${base}-${attempt}`;
    if (attempt > 50) return null;
  }
  return slug;
}

// Verifica permisos de administracion del blog
async function requireBlogAccess(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) return null;
  const role = session.user.role ?? "";
  const isAuthorized = ["OWNER", "ADMIN"].includes(role) || session.user.isSuperAdmin;
  if (!isAuthorized) return null;
  return session;
}

// Inserta nuevo post en base de datos
async function insertPost(session: Session, data: PostInput) {
  const slug = await generateUniqueSlug(data.title, session.user.tenantId);
  if (!slug) return { success: false, error: "SLUG_CONFLICT" };

  const post = await prisma.post.create({
    data: {
      tenantId: session.user.tenantId,
      authorId: session.user.id,
      title: data.title,
      slug,
      excerpt: data.excerpt || null,
      content: data.content,
      coverColor: data.coverColor ?? null,
      published: false,
    },
  });

  revalidatePath("/dashboard/blog");
  return { success: true, postId: post.id, slug: post.slug };
}

// Crea un nuevo post en estado borrador
export async function createPostAction(input: unknown) {
  return withActionLogging("createPostAction", async () => {
    const session = await requireBlogAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const parsed = postInputSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

    return insertPost(session, parsed.data);
  })();
}

// Actualiza contenido de un post existente
export async function updatePostAction(postId: string, input: unknown) {
  return withActionLogging("updatePostAction", async () => {
    const session = await requireBlogAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const parsed = postInputSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

    const existing = await prisma.post.findFirst({
      where: { id: postId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    await prisma.post.update({
      where: { id: postId },
      data: {
        title: parsed.data.title,
        excerpt: parsed.data.excerpt || null,
        content: parsed.data.content,
        coverColor: parsed.data.coverColor ?? null,
      },
    });

    revalidatePath("/dashboard/blog");
    revalidatePath(`/blog/${existing.slug}`);
    return { success: true };
  })();
}

// Alterna estado de publicacion de un post
export async function togglePublishAction(postId: string) {
  return withActionLogging("togglePublishAction", async () => {
    const session = await requireBlogAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const existing = await prisma.post.findFirst({
      where: { id: postId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    const nextPublished = !existing.published;
    await prisma.post.update({
      where: { id: postId },
      data: {
        published: nextPublished,
        publishedAt: nextPublished ? new Date() : null,
      },
    });

    revalidatePath("/dashboard/blog");
    revalidatePath("/blog");
    revalidatePath(`/blog/${existing.slug}`);
    return { success: true, published: nextPublished };
  })();
}

// Elimina permanentemente un post del tenant
export async function deletePostAction(postId: string) {
  return withActionLogging("deletePostAction", async () => {
    const session = await requireBlogAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const existing = await prisma.post.findFirst({
      where: { id: postId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    await prisma.post.delete({ where: { id: postId } });
    revalidatePath("/dashboard/blog");
    revalidatePath("/blog");
    return { success: true };
  })();
}
