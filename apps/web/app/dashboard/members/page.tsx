import React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";

// Dinamico para que siempre traiga la data mas reciente
export const dynamic = "force-dynamic";

import { getMembers } from "../../../app/actions/member-actions";
import MembersList from "../../../components/members/MembersList";

export default async function MembersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/members");
  }

  const result = await getMembers();

  if (!result?.success) {
    return (
      <div className="p-8 text-center text-red-500 font-bold bg-red-50 rounded-[2rem] border border-red-100">
        Error al cargar la lista de miembros. Por favor, intente de nuevo.
      </div>
    );
  }

  const members = result.data ?? [];

  return (
    <MembersList initialMembers={members} />
  );
}
