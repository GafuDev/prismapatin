/**
 * route.ts — Endpoint API para subida y eliminación de avatar de un miembro.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { processAvatar } from "../../../../../lib/image-utils";
import { saveAvatar, deleteAvatar, versionedAvatarUrl } from "../../../../../lib/avatar-storage";
import { rateLimit } from "../../../../../lib/rate-limit";

type RouteContext = { params: Promise<{ id: string }> };

// Verifica si la sesión actual tiene autorización sobre el miembro
function canManageAvatar(
  userId: string,
  userRole: string,
  memberUserId: string | null
): boolean {
  if (memberUserId && memberUserId === userId) return true;
  return ["COACH", "ADMIN", "OWNER"].includes(userRole);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId || !session.user.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const member = await prisma.member.findFirst({
    where: { id, tenantId: session.user.tenantId },
  });

  if (!member) {
    return NextResponse.json({ error: "member_not_found" }, { status: 404 });
  }

  if (!canManageAvatar(session.user.id, session.user.role, member.userId)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "missing_file" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const processed = await processAvatar(buffer);
  if (!processed) {
    return NextResponse.json({ error: "invalid_image" }, { status: 400 });
  }

  const rl = await rateLimit(`avatar:${member.id}`, 5, 3600);
  if (!rl.success) {
    return NextResponse.json({ error: "rate_limit_exceeded" }, { status: 429 });
  }

  const baseAvatarUrl = await saveAvatar(processed, session.user.tenantId, member.id);
  const avatarUrl = versionedAvatarUrl(baseAvatarUrl);
  await prisma.member.update({ where: { id: member.id }, data: { avatarUrl } });

  return NextResponse.json({ ok: true, avatarUrl });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId || !session.user.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const member = await prisma.member.findFirst({
    where: { id, tenantId: session.user.tenantId },
  });

  if (!member) {
    return NextResponse.json({ error: "member_not_found" }, { status: 404 });
  }

  if (!canManageAvatar(session.user.id, session.user.role, member.userId)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  await deleteAvatar(session.user.tenantId, member.id);
  await prisma.member.update({ where: { id: member.id }, data: { avatarUrl: null } });

  return NextResponse.json({ ok: true });
}

