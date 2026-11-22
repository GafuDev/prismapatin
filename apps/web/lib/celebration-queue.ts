/**
 * celebration-queue.ts — Cola de celebraciones diferidas para miembros.
 */
import { prisma, Prisma } from "@repo/db";

export type CelebrationPayload = {
  levelUp?: number;
  badges?: string[];
  streak?: boolean;
  frames?: string[];
};

export async function enqueueCelebration(
  memberId: string,
  payload: CelebrationPayload
): Promise<void> {
  try {
    const member = await prisma.member.findUnique({
      where: { id: memberId },
      select: { pendingCelebration: true },
    });
    const existing = (member?.pendingCelebration as CelebrationPayload) ?? {};
    const frames = [...(existing.frames ?? []), ...(payload.frames ?? [])];
    const merged: CelebrationPayload = {
      levelUp: payload.levelUp ?? existing.levelUp,
      badges: [...(existing.badges ?? []), ...(payload.badges ?? [])],
      streak: Boolean(payload.streak || existing.streak),
      ...(frames.length > 0 ? { frames } : {}),
    };
    await prisma.member.update({
      where: { id: memberId },
      data: { pendingCelebration: merged },
    });
  } catch {
    // Best-effort no bloqueante
  }
}

export async function peekCelebration(
  memberId: string
): Promise<CelebrationPayload | null> {
  try {
    const member = await prisma.member.findUnique({
      where: { id: memberId },
      select: { pendingCelebration: true },
    });
    if (!member?.pendingCelebration) return null;
    return member.pendingCelebration as CelebrationPayload;
  } catch {
    return null;
  }
}

export async function consumeCelebration(
  memberId: string
): Promise<CelebrationPayload | null> {
  try {
    const member = await prisma.member.findUnique({
      where: { id: memberId },
      select: { pendingCelebration: true },
    });
    if (!member?.pendingCelebration) return null;
    await prisma.member.update({
      where: { id: memberId },
      data: { pendingCelebration: Prisma.DbNull },
    });
    return member.pendingCelebration as CelebrationPayload;
  } catch {
    return null;
  }
}
