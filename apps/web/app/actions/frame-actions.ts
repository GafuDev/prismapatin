/**
 * frame-actions.ts — Server actions para consulta y equipamiento de marcos de avatar.
 */
"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "@repo/logger/server";

export interface FrameInfo {
  id: string;
  name: string;
  description: string | null;
  styleKey: string;
  unlockLevel: number | null;
  unlockBadge: string | null;
  order: number;
  isDefault: boolean;
  isUnlocked: boolean;
  isEquipped: boolean;
}

export interface MemberFramesData {
  frames: FrameInfo[];
  equippedFrameId: string | null;
}

// Obtiene todos los marcos del sistema y el estado de desbloqueo del miembro actual
export async function getMemberFramesAction(): Promise<{
  success: boolean;
  data?: MemberFramesData;
  error?: string;
}> {
  return withActionLogging("getMemberFramesAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.id || !session.user.tenantId) {
      return { success: false, error: "NO_SESSION" };
    }

    const member = await prisma.member.findFirst({
      where: { userId: session.user.id, tenantId: session.user.tenantId },
      select: { id: true, equippedFrameId: true },
    });

    if (!member) {
      return { success: false, error: "NO_MEMBER" };
    }

    const [allFrames, memberFrames] = await Promise.all([
      prisma.frame.findMany({ orderBy: { order: "asc" } }),
      prisma.memberFrame.findMany({
        where: { memberId: member.id },
        select: { frameId: true },
      }),
    ]);

    const unlockedIds = new Set(memberFrames.map((mf) => mf.frameId));

    const frames: FrameInfo[] = allFrames.map((f) => ({
      id: f.id,
      name: f.name,
      description: f.description,
      styleKey: f.styleKey,
      unlockLevel: f.unlockLevel,
      unlockBadge: f.unlockBadge,
      order: f.order,
      isDefault: f.isDefault,
      isUnlocked: f.isDefault || unlockedIds.has(f.id),
      isEquipped: member.equippedFrameId === f.id,
    }));

    return {
      success: true,
      data: {
        frames,
        equippedFrameId: member.equippedFrameId,
      },
    };
  })();
}

// Equipa un marco para el miembro actual si está desbloqueado
export async function equipFrameAction(frameId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  return withActionLogging("equipFrameAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.id || !session.user.tenantId) {
      return { success: false, error: "NO_SESSION" };
    }

    const member = await prisma.member.findFirst({
      where: { userId: session.user.id, tenantId: session.user.tenantId },
      select: { id: true },
    });

    if (!member) {
      return { success: false, error: "NO_MEMBER" };
    }

    const targetFrame = await prisma.frame.findUnique({
      where: { id: frameId },
    });

    if (!targetFrame) {
      return { success: false, error: "FRAME_NOT_FOUND" };
    }

    if (!targetFrame.isDefault) {
      const unlocked = await prisma.memberFrame.findUnique({
        where: {
          memberId_frameId: {
            memberId: member.id,
            frameId: targetFrame.id,
          },
        },
      });

      if (!unlocked) {
        return { success: false, error: "FRAME_LOCKED" };
      }
    }

    await prisma.member.update({
      where: { id: member.id },
      data: { equippedFrameId: targetFrame.id },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/feed");
    revalidatePath("/dashboard/ranking");
    revalidatePath("/dashboard/members");

    return { success: true };
  })();
}
