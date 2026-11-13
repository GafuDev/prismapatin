import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireRole } from "../../../../lib/permissions";
import SeasonManager from "./SeasonManager";

export const dynamic = "force-dynamic";

export default async function ManageSeasonsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/seasons/manage");
  }

  requireRole(session, ["ADMIN", "OWNER"], "/dashboard/seasons");

  const seasons = await prisma.season.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: { startsAt: "desc" }
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SeasonManager initialSeasons={seasons} />
    </div>
  );
}
