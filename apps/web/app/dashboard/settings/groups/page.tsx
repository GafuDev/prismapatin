import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { canAccessSettings } from "../../../../lib/permissions";
import { GroupsManager } from "../../../../components/links/GroupsManager";

export const dynamic = "force-dynamic";

export default async function SettingsGroupsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Super Admin no tiene tenant asignado. Esta sección requiere un club.
      </div>
    );
  }

  if (!canAccessSettings(session.user.role, "groups")) {
    redirect("/dashboard/profile");
  }

  return (
    <div className="space-y-6">
      <GroupsManager />
    </div>
  );
}
