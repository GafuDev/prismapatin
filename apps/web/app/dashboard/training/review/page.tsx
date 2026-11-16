import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireRole } from "../../../../lib/permissions";
import ReviewQueue from "../../../../components/training/ReviewQueue";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["COACH", "ADMIN", "OWNER"], "/dashboard/profile");

  const pending = await prisma.memberMission.findMany({
    where: {
      proofStatus: "SUBMITTED",
      member: { tenantId: session!.user.tenantId },
    },
    orderBy: { finishedAt: "asc" },
    include: {
      member: { select: { firstName: true, lastName: true, avatarUrl: true } },
      mission: { select: { name: true, xpReward: true } },
    },
  });

  return <ReviewQueue items={JSON.parse(JSON.stringify(pending))} />;
}
