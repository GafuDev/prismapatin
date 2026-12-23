/**
 * route.ts — Endpoint API para subida y eliminación de imagen de portada de un post del blog.
 */
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { processPostCoverImage } from "../../../../../lib/image-utils";
import {
  savePostCover,
  deletePostCover,
  versionedAvatarUrl,
} from "../../../../../lib/avatar-storage";
import { revalidateBlog } from "../../../../../lib/revalidate";

const MAX_POST_COVER_BYTES = 5 * 1024 * 1024; // 5MB

type RouteContext = { params: Promise<{ id: string }> };

function canManagePostImage(
  userId: string,
  userRole: string | undefined,
  authorId: string,
  isSuperAdmin?: boolean
): boolean {
  if (authorId === userId) return true;
  if (isSuperAdmin) return true;
  return ["ADMIN", "OWNER"].includes(userRole ?? "");
}

export async function POST(request: NextRequest, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId || !session.user.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const post = await prisma.post.findFirst({
    where: { id, tenantId: session.user.tenantId },
    select: { id: true, tenantId: true, authorId: true, slug: true },
  });

  if (!post) {
    return NextResponse.json({ error: "post_not_found" }, { status: 404 });
  }

  if (!canManagePostImage(session.user.id, session.user.role, post.authorId, session.user.isSuperAdmin)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "missing_file" }, { status: 400 });
  }

  if (file.type && !file.type.startsWith("image/")) {
    return NextResponse.json({ error: "invalid_mime_type" }, { status: 400 });
  }

  if (file.size > MAX_POST_COVER_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length > MAX_POST_COVER_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 400 });
  }

  const processed = await processPostCoverImage(buffer);
  if (!processed) {
    return NextResponse.json({ error: "invalid_image" }, { status: 400 });
  }

  const baseCoverUrl = await savePostCover(processed, session.user.tenantId, post.id);
  const hash = crypto.createHash("sha256").update(processed).digest("hex").slice(0, 10);
  const coverImage = versionedAvatarUrl(baseCoverUrl, hash);

  await prisma.post.update({
    where: { id: post.id },
    data: { coverImage },
  });

  revalidateBlog(post.slug);
  return NextResponse.json({ ok: true, coverImage });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId || !session.user.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const post = await prisma.post.findFirst({
    where: { id, tenantId: session.user.tenantId },
    select: { id: true, tenantId: true, authorId: true, slug: true },
  });

  if (!post) {
    return NextResponse.json({ error: "post_not_found" }, { status: 404 });
  }

  if (!canManagePostImage(session.user.id, session.user.role, post.authorId, session.user.isSuperAdmin)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  await deletePostCover(session.user.tenantId, post.id);
  await prisma.post.update({
    where: { id: post.id },
    data: { coverImage: null },
  });

  revalidateBlog(post.slug);
  return NextResponse.json({ ok: true });
}
