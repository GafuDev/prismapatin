import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";
import SettingsShell from "./SettingsShell";
import { getTabsForRole } from "./tabs";

export const dynamic = "force-dynamic";

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/settings");
  }

  const role = session.user.role;
  const rawTabs = getTabsForRole(role);
  const tabs = rawTabs.map((tab) => ({
    href: tab.href,
    label: tab.label,
  }));

  return <SettingsShell tabs={tabs}>{children}</SettingsShell>;
}
