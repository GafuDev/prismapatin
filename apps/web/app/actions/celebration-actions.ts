/**
 * celebration-actions.ts — Server actions para consumo de celebraciones diferidas.
 */
"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma, Prisma } from "@repo/db";
import { withActionLogging } from "@repo/logger/server";
import { noRevalidateNeeded } from "../../lib/revalidate";

export async function consumeCelebrationAction(
  explicitMemberId?: string
): Promise<{ success: boolean; error?: string }> {
  return withActionLogging("consumeCelebrationAction", async () => {
    let memberId = explicitMemberId;

    if (!memberId) {
      const session = (await getServerSession(authOptions)) as Session | null;
      memberId = (session?.user as { memberId?: string })?.memberId;
      if (!memberId && session?.user?.id && session.user.tenantId) {
        const mem = await prisma.member.findFirst({
          where: { userId: session.user.id, tenantId: session.user.tenantId },
          select: { id: true },
        });
        memberId = mem?.id;
      }
    }

    if (!memberId) {
      return { success: false, error: "NO_MEMBER" };
    }

    await prisma.member.update({
      where: { id: memberId },
      data: { pendingCelebration: Prisma.DbNull },
    });
    noRevalidateNeeded("consumeCelebrationAction limpia flag tras mostrar confetti sin re-render RSC");

    return { success: true };
  })();
}
