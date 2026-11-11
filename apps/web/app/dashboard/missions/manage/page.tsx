import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { Target, ArrowLeft } from "lucide-react";
import { requireRole } from "../../../../lib/permissions";

export const dynamic = "force-dynamic";

export default async function ManageMissionsPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["OWNER", "ADMIN", "COACH"], "/dashboard/missions");

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-center p-8">
      <div className="w-20 h-20 rounded-3xl bg-pink-50 border border-pink-100 flex items-center justify-center text-[#F472B6] mb-6 shadow-sm">
        <Target className="w-10 h-10" />
      </div>
      <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] mb-2 tracking-tight">
        Gestor de Misiones
      </h2>
      <p className="text-slate-500 max-w-md text-sm md:text-base font-medium mb-8">
        Próximamente (Sprint v2.8). Aquí entrenadores y directivos podrán crear,
        editar y asignar misiones personalizadas para el club.
      </p>
      <Link
        href="/dashboard/missions"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a Misiones
      </Link>
    </div>
  );
}

