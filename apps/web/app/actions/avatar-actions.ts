/**
 * avatar-actions.ts — Server Actions para gestión del avatar de patinadoras.
 */
"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { processAvatar } from "../../lib/image-utils";
import { saveAvatar, deleteAvatar, versionedAvatarUrl } from "../../lib/avatar-storage";
import { rateLimit } from "../../lib/rate-limit";

// Revalida las páginas públicas y privadas que muestran el avatar
function revalidateAvatarPaths(): void {
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/feed");
  revalidatePath("/dashboard/ranking");
  revalidatePath("/dashboard/members");
}

// Resuelve y autoriza el miembro a modificar según sesión y rol
async function getAuthorizedMember(session: Session, memberId?: string | null) {
  const where = memberId
    ? { id: memberId, tenantId: session.user.tenantId }
    : { userId: session.user.id, tenantId: session.user.tenantId };

  const member = await prisma.member.findFirst({ where });
  if (!member) return null;

  const isOwner = member.userId && member.userId === session.user.id;
  const isStaff = ["COACH", "ADMIN", "OWNER"].includes(session.user.role);
  if (!isOwner && !isStaff) return null;

  return member;
}

// Acción para procesar y almacenar el nuevo avatar del miembro
export const uploadAvatarAction = withActionLogging(
  "uploadAvatarAction",
  async (formData: FormData) => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !session.user.id) {
      return { success: false, error: "UNAUTHORIZED", avatarUrl: null };
    }

    const memberId = formData.get("memberId") as string | null;
    const member = await getAuthorizedMember(session, memberId);
    if (!member) {
      return { success: false, error: "FORBIDDEN", avatarUrl: null };
    }

    const file = formData.get("file") as File | null;
    if (!file) return { success: false, error: "MISSING_FILE", avatarUrl: null };

    const buffer = Buffer.from(await file.arrayBuffer());
    const processed = await processAvatar(buffer);
    if (!processed) return { success: false, error: "INVALID_IMAGE", avatarUrl: null };

    const rl = await rateLimit(`avatar:${member.id}`, 5, 3600);
    if (!rl.success) return { success: false, error: "RATE_LIMITED", avatarUrl: null };

    const baseAvatarUrl = await saveAvatar(processed, session.user.tenantId, member.id);
    const avatarUrl = versionedAvatarUrl(baseAvatarUrl);
    await prisma.member.update({ where: { id: member.id }, data: { avatarUrl } });

    revalidateAvatarPaths();
    return { success: true, avatarUrl };
  }
);

// Acción para eliminar el avatar actual y restaurar iniciales
export const removeAvatarAction = withActionLogging(
  "removeAvatarAction",
  async (memberId?: string) => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !session.user.id) {
      return { success: false, error: "UNAUTHORIZED" };
    }

    const member = await getAuthorizedMember(session, memberId);
    if (!member) return { success: false, error: "FORBIDDEN" };

    await deleteAvatar(session.user.tenantId, member.id);
    await prisma.member.update({ where: { id: member.id }, data: { avatarUrl: null } });

    revalidateAvatarPaths();
    return { success: true };
  }
);

