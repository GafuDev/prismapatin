import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireRole } from "../../../../lib/permissions";
import { getPlanUsage } from "../../../../lib/plan-guard";
import PlanUsageCard from "../../../../components/settings/PlanUsageCard";
import ClubProfileForm from "./ClubProfileForm";

export const dynamic = "force-dynamic";

export default async function ClubSettingsProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/settings/profile");
  }

  requireRole(session, ["OWNER"], "/dashboard");

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.user.tenantId },
  });

  if (!tenant) {
    redirect("/dashboard");
  }

  const stats = await getPlanUsage(session.user.tenantId);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Perfil del Club
        </h1>
        <p className="text-slate-500 font-medium text-sm">
          Información pública, canales de contacto e identidad institucional.
        </p>
      </div>

      <PlanUsageCard stats={stats} />
      <ClubProfileForm tenant={tenant} />
    </div>
  );
}
