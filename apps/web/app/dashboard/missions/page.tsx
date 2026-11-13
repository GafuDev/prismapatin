/**
 * missions/page.tsx
 *
 * Misiones de la patinadora / Acceso a gestión para Coaches y Admins.
 */
import * as React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { getMyMissions } from "../../actions/mission-actions";
import MissionsClient from "./MissionsClient";
import { Settings } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MissionsPage() {
  const session = await getServerSession(authOptions);
  const isManager = session?.user?.role && ["COACH", "ADMIN", "OWNER"].includes(session.user.role);

  const result = await getMyMissions();

  if (!result.success || !result.data) {
    if (isManager) {
      redirect("/dashboard/missions/manage");
    }
    return (
      <p className="text-main-gray font-bold">
        No hay un perfil de patinadora vinculado.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {isManager && (
        <div className="flex justify-end">
          <Link
            href="/dashboard/missions/manage"
            className="px-4 py-2 rounded-xl bg-pink-50 text-brand-primary text-xs font-bold border border-pink-100 flex items-center gap-1.5 hover:bg-pink-100 transition-colors"
          >
            <Settings className="w-4 h-4" />
            Gestionar Misiones del Club
          </Link>
        </div>
      )}
      <MissionsClient missions={result.data} />
    </div>
  );
}
