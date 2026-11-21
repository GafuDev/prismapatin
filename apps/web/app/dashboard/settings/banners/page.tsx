import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { redirect } from "next/navigation";
import { canAccessSettings } from "../../../../lib/permissions";
import BannerManager from "../../../../components/settings/BannerManager";

export const dynamic = "force-dynamic";

export default async function SettingsBannersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  const role = session.user.role ?? "";
  if (!canAccessSettings(role, "banners") && !session.user.isSuperAdmin) {
    redirect("/dashboard/settings/account");
  }

  const banners = await prisma.newsBanner.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: { order: "asc" },
    select: {
      id: true,
      title: true,
      description: true,
      ctaLabel: true,
      ctaUrl: true,
      color: true,
      icon: true,
      order: true,
      isActive: true,
      startsAt: true,
      endsAt: true,
    },
  });

  return <BannerManager initialBanners={JSON.parse(JSON.stringify(banners))} />;
}
