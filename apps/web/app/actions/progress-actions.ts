"use server";

import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";

async function getSession() {
  return await getServerSession(authOptions) as Session | null;
}

export async function getSkills() {
  const session = await getSession();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  return prisma.skill.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: [{ level: "asc" }, { order: "asc" }],
  });
}

export async function getMemberProgress(memberId: string) {
  const session = await getSession();
  if (!session?.user?.tenantId) throw new Error("Unauthorized");

  return prisma.progress.findMany({
    where: { 
      tenantId: session.user.tenantId,
      memberId: memberId
    },
    include: {
      skill: true
    }
  });
}

export async function updateSkillProgress(memberId: string, skillId: string, score: number) {
  const session = await getSession();
  if (!session?.user?.tenantId || !["ADMIN", "COACH", "OWNER"].includes(session.user.role)) {
    throw new Error("Unauthorized");
  }

  try {
    const progress = await prisma.progress.upsert({
      where: {
        memberId_skillId: {
          memberId,
          skillId
        }
      },
      update: { score, updatedAt: new Date() },
      create: {
        memberId,
        skillId,
        score,
        tenantId: session.user.tenantId
      }
    });

    logger.info("Progreso actualizado", { memberId, skillId, score });
    revalidatePath("/dashboard/progress");
    return { success: true, progress };
  } catch (error) {
    logger.error("Error al actualizar progreso", { error });
    throw new Error("Error updating progress");
  }
}
