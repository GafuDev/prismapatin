import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireRole } from "../../../../lib/permissions";
import MissionManager from "./MissionManager";

export const dynamic = "force-dynamic";

export default async function ManageMissionsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/missions/manage");
  }

  requireRole(session, ["COACH", "ADMIN", "OWNER"], "/dashboard/missions");

  const missions = await prisma.mission.findMany({
    where: { tenantId: session.user.tenantId },
    include: {
      exercises: { select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <MissionManager initialMissions={JSON.parse(JSON.stringify(missions))} />
    </div>
  );
}
