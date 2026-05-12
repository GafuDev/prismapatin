"use server";

import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";

async function getSession() {
  return await getServerSession(authOptions) as Session | null;
}

export async function getMemberAchievements(memberId: string) {
  const session = await getSession();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const [badges, titles, frames] = await Promise.all([
    prisma.memberBadge.findMany({
      where: { memberId },
      include: { badge: true }
    }),
    prisma.memberTitle.findMany({
      where: { memberId },
      include: { title: true }
    }),
    prisma.memberFrame.findMany({
      where: { memberId },
      include: { frame: true }
    })
  ]);

  return { badges, titles, frames };
}

export async function awardBadge(memberId: string, badgeId: string) {
  const session = await getSession();
  if (!session?.user?.tenantId || !["ADMIN", "COACH", "OWNER"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }

  try {
    await prisma.memberBadge.upsert({
      where: {
        memberId_badgeId: { memberId, badgeId }
      },
      update: {},
      create: { memberId, badgeId }
    });

    logger.info("Badge otorgado", { memberId, badgeId });
    revalidatePath("/dashboard/progress");
    revalidatePath("/dashboard/members");
    return { success: true };
  } catch (error) {
    logger.error("Error al otorgar badge", { error });
    throw new Error("Error awarding badge");
  }
}

export async function setActiveTitle(memberId: string, titleId: string, active: boolean) {
  const session = await getSession();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  try {
    // Si se activa uno, desactivar los demás del mismo miembro
    if (active) {
      await prisma.memberTitle.updateMany({
        where: { memberId },
        data: { isActive: false }
      });
    }

    await prisma.memberTitle.update({
      where: {
        memberId_titleId: { memberId, titleId }
      },
      data: { isActive: active }
    });

    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch {
    throw new Error("Error setting active title");
  }
}

export async function getAvailableAchievements() {
  const session = await getSession();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  const [badges, titles, frames] = await Promise.all([
    prisma.badge.findMany({ where: { tenantId: session.user.tenantId } }),
    prisma.title.findMany({ where: { tenantId: session.user.tenantId } }),
    prisma.frame.findMany({ where: { tenantId: session.user.tenantId } })
  ]);

  return { badges, titles, frames };
}
