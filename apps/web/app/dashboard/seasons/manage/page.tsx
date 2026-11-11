import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { CalendarRange, ArrowLeft } from "lucide-react";
import { requireRole } from "../../../../lib/permissions";

export const dynamic = "force-dynamic";

export default async function ManageSeasonsPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["OWNER", "ADMIN"], "/dashboard/seasons");

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-center p-8">
      <div className="w-20 h-20 rounded-3xl bg-purple-50 border border-purple-100 flex items-center justify-center text-[#A78BFA] mb-6 shadow-sm">
        <CalendarRange className="w-10 h-10" />
      </div>
      <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] mb-2 tracking-tight">
        Gestor de Temporadas
      </h2>
      <p className="text-slate-500 max-w-md text-sm md:text-base font-medium mb-8">
        Próximamente (Sprint v2.8). Configuración de aperturas de temporada,
        fechas de cierre y ponderación de puntuaciones de club.
      </p>
      <Link
        href="/dashboard/seasons"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a Temporadas
      </Link>
    </div>
  );
}

