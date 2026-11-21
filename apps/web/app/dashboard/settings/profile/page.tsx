import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { canAccessSettings } from "../../../../lib/permissions";
import { getPlanUsage } from "../../../../lib/plan-guard";
import PlanUsageCard from "../../../../components/settings/PlanUsageCard";
import ClubProfileForm from "./ClubProfileForm";

export const dynamic = "force-dynamic";

export default async function ClubSettingsProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/settings/profile");
  }

  if (!canAccessSettings(session.user.role, "profile")) {
    redirect("/dashboard/settings/account");
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId },
  });

  if (!tenant) {
    redirect("/dashboard");
  }

  const stats = await getPlanUsage(session.user.tenantId);

  return (
    <div className="space-y-6">
      <PlanUsageCard stats={stats} />
      <ClubProfileForm tenant={tenant} />
    </div>
  );
}
