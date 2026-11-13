import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@repo/auth";
import { Shield, Building2, BarChart3, PlusCircle, ArrowLeft } from "lucide-react";

export default async function SuperAdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isSuperAdmin) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F2937] flex flex-col font-sans">
      <header className="border-b border-[#E5E0D8] bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#7C3AED] border border-purple-200 flex items-center justify-center font-black">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-[#1F2937]">Super Admin</h1>
            <p className="text-xs text-[#6B7280]">Plataforma Prisma Patín</p>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <Link
            href="/super-admin"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#4B5563] hover:text-[#1F2937] hover:bg-[#F3EFEA] transition flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-[#7C3AED]" />
            Clubes
          </Link>
          <Link
            href="/super-admin/metrics"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#4B5563] hover:text-[#1F2937] hover:bg-[#F3EFEA] transition flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4 text-[#C084A0]" />
            Métricas
          </Link>
          <Link
            href="/super-admin/tenants/new"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#7C3AED] hover:bg-[#6D28D9] text-white transition flex items-center gap-2 shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            Nuevo Club
          </Link>
          <Link
            href="/dashboard"
            className="ml-4 px-3 py-2 rounded-xl text-xs font-bold text-[#6B7280] hover:text-[#1F2937] border border-[#E5E0D8] hover:bg-[#F3EFEA] transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            → App
          </Link>
        </nav>
      </header>

      <main className="p-8 max-w-6xl w-full mx-auto grow">{children}</main>
    </div>
  );
}
