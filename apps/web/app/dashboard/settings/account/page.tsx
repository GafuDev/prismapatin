import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { redirect } from "next/navigation";
import { canAccessSettings } from "../../../../lib/permissions";
import AccountForm from "../../../../components/settings/AccountForm";

export const dynamic = "force-dynamic";

function EmptyMemberProfile() {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-8 text-center">
      <p className="text-sm text-slate-500">
        No tienes un perfil de deportista vinculado. Contacta a tu coach.
      </p>
    </div>
  );
}

export default async function AccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId || !session.user.id) {
    redirect("/auth/login?callbackUrl=/dashboard/settings/account");
  }
  if (!canAccessSettings(session.user.role, "account")) {
    redirect("/dashboard/profile");
  }

  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
  });

  if (!member) {
    return <EmptyMemberProfile />;
  }

  return <AccountForm member={JSON.parse(JSON.stringify(member))} />;
}
