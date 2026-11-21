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
    redirect("/auth/login?callbackUrl=/dashboard/settings/groups");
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
