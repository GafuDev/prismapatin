import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { BookOpen, ArrowLeft } from "lucide-react";
import { requireRole } from "../../../lib/permissions";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["OWNER", "ADMIN"], "/dashboard/profile");

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-center p-8">
      <div className="w-20 h-20 rounded-3xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary mb-6 shadow-sm">
        <BookOpen className="w-10 h-10" />
      </div>
      <h2 className="text-2xl md:text-3xl font-black text-[#0F172A] mb-2 tracking-tight">
        Gestor de Blog del Club
      </h2>
      <p className="text-slate-500 max-w-md text-sm md:text-base font-medium mb-8">
        Próximamente (Sprint v2.8). Redacción y publicación de noticias oficiales,
        comunicados y avisos institucionales del club.
      </p>
      <Link
        href="/dashboard/profile"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a Mi Perfil
      </Link>
    </div>
  );
}

