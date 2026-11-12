import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@repo/auth";
import { Shield, Building2, BarChart3, PlusCircle, ArrowLeft } from "lucide-react";

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isSuperAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white">Super Admin</h1>
            <p className="text-xs text-slate-400">Plataforma Prisma Patín</p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <Link
            href="/super-admin"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
          >
            <Building2 className="w-4 h-4" />
            Tenants
          </Link>
          <Link
            href="/super-admin/metrics"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Métricas
          </Link>
          <Link
            href="/super-admin/tenants/new"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-500 text-white transition flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Nuevo Club
          </Link>
          <Link
            href="/dashboard"
            className="ml-4 px-3 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900 transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ir a la App
          </Link>
        </nav>
      </header>

      <main className="p-8 max-w-6xl w-full mx-auto grow">{children}</main>
    </div>
  );
}

