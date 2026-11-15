import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { can } from "../../../../lib/permissions";
import { getTenantLinksAction } from "../../../actions/link-actions";
import LinksManager from "../../links/LinksManager";

export const dynamic = "force-dynamic";

export default async function TrainingLinksPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/training/links");
  }

  const role = session.user.role;
  if (!can(role, "viewLinks")) {
    redirect("/dashboard/profile");
  }

  const canManage = can(role, "manageLinks");
  const res = await getTenantLinksAction();
  const links = res.success && res.data ? res.data : [];

  return <LinksManager initialLinks={links} canManage={canManage} />;
}
