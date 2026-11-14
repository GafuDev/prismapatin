/**
 * layout.tsx (dashboard)
 *
 * Layout compartido por todas las rutas del dashboard.
 * Responsive: Drawer y BottomNav en mobile (< md), Sidebar fijo en desktop.
 */
import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "../../components/dashboard/Sidebar";
import BottomNav from "../../components/dashboard/BottomNav";
import { runWithCorrelationId } from "../../lib/correlation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const correlationId =
    headersList.get("x-correlation-id") ||
    headersList.get("x-request-id") ||
    crypto.randomUUID();

  return runWithCorrelationId(correlationId, async () => {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      redirect("/auth/login");
    }

    const todayFormatted = new Date().toLocaleDateString("es-CL", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    return (
      <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
        {/* SIDEBAR: Drawer en mobile, fijo en desktop */}
        <Sidebar role={session.user.role} />

        {/* ÁREA PRINCIPAL */}
        <main className="flex-1 pb-24 md:pb-6 px-4 md:px-8 pt-16 md:pt-4 flex flex-col overflow-x-hidden min-w-0">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_32px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col flex-1">
            {/* Barra superior con fecha y estado */}
            <header className="px-6 md:px-10 py-5 flex items-center justify-between border-b border-slate-50 bg-white/70 backdrop-blur-md sticky top-0 z-10">
              <div className="flex flex-col gap-0.5">
                <h1 className="font-black text-[#0F172A] tracking-tight text-xl md:text-2xl leading-none">
                  Bienvenida de nuevo
                </h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Estado del club: Activo
                </p>
              </div>

              <div className="text-xs md:text-sm text-slate-500 font-medium capitalize hidden sm:block">
                {todayFormatted}
              </div>
            </header>

            {/* Contenido de la ruta */}
            <div className="flex-1 p-4 md:p-8 overflow-y-auto">{children}</div>
          </div>
        </main>

        {/* BOTTOM NAV: solo visible en mobile (< md) */}
        <BottomNav role={session.user.role} />
      </div>
    );
  });
}
