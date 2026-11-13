/**
 * seasons/page.tsx — Temporadas del club y acceso a gestión para Admins.
 */
import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { getMySeasons } from "../../actions/season-actions";
import SeasonsClient from "./SeasonsClient";
import { Settings } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SeasonsPage() {
  const session = await getServerSession(authOptions);
  const canManage = session?.user?.role && ["ADMIN", "OWNER"].includes(session.user.role);
  const result = await getMySeasons();

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Link
            href="/dashboard/seasons/manage"
            className="px-4 py-2 rounded-xl bg-pink-50 text-brand-primary text-xs font-bold border border-pink-100 flex items-center gap-1.5 hover:bg-pink-100 transition-colors"
          >
            <Settings className="w-4 h-4" />
            Gestionar Temporadas
          </Link>
        </div>
      )}
      <SeasonsClient result={result} />
    </div>
  );
}
