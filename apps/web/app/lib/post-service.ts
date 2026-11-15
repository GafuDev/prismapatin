import { z } from "zod";
import { prisma } from "@repo/db";
import type { SessionClaims } from "@repo/types";
import { sanitizeHtml, sanitizeText } from "./sanitize";
import { getTenantFilter } from "./tenant";

const idSchema = z.string().cuid();

export const createPostSchema = z
  .object({
    content: z.string().min(1).max(10000).transform(sanitizeHtml),
    published: z.boolean().default(false),
    title: z.string().min(1).max(160).transform(sanitizeText)
  })
  .strict();

export const updatePostSchema = createPostSchema
  .pick({ content: true, published: true, title: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

export async function listPosts(session: SessionClaims) {
  try {
    return await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      where: getTenantFilter(session)
    });
  } catch (error) {
    throw new Error(`List posts failed: ${(error as Error).message}`);
  }
}

export async function getPost(id: string, session: SessionClaims) {
  try {
    return await prisma.post.findFirst({
      where: { id: idSchema.parse(id), ...getTenantFilter(session) }
    });
  } catch (error) {
    throw new Error(`Get post failed: ${(error as Error).message}`);
  }
}

export async function createPost(payload: unknown, session: SessionClaims) {
  try {
    const parsed = createPostSchema.parse(payload);
    const slug = `${parsed.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now()}`;
    const data = {
      ...parsed,
      slug,
      ...getTenantFilter(session),
      authorId: session.userId
    };
    return await prisma.post.create({ data });
  } catch (error) {
    throw new Error(`Create post failed: ${(error as Error).message}`);
  }
}

export async function updatePost(id: string, session: SessionClaims, payload: unknown) {
  try {
    const data = updatePostSchema.parse(payload);
    const result = await prisma.post.updateMany({
      data,
      where: { id: idSchema.parse(id), ...getTenantFilter(session) }
    });
    if (result.count < 1) return null;
    return await getPost(id, session);
  } catch (error) {
    throw new Error(`Update post failed: ${(error as Error).message}`);
  }
}

export async function deletePost(id: string, session: SessionClaims) {
  try {
    return await prisma.post.deleteMany({
      where: { id: idSchema.parse(id), ...getTenantFilter(session) }
    });
  } catch (error) {
    throw new Error(`Delete post failed: ${(error as Error).message}`);
  }
}
