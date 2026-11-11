/**
 * layout.tsx (dashboard)
 *
 * Layout compartido por todas las rutas del dashboard.
 * Estilo "Glide": Sidebar fijo a la izquierda, área de contenido con tarjeta grande blanca.
 */
import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "../../components/dashboard/Sidebar";
import Avatar from "../../components/ui/Avatar";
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

    return (
      <div className="min-h-screen w-full flex p-4 gap-6 box-border">
        {/* SIDEBAR: dinámico según rol de la sesión */}
        <Sidebar role={session.user.role} />

        {/* AREA PRINCIPAL: tarjeta contenedora */}
        <main className="grow bg-white rounded-3xl border border-slate-100 shadow-[0_4px_32px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col h-[calc(100vh-32px)]">
          {/* Barra superior */}
          <header className="h-24 px-10 flex items-center justify-between border-b border-slate-50/80 bg-white/50 backdrop-blur-md z-10 sticky top-0">
            <div className="flex flex-col gap-1">
              <h1 className="font-black text-[#0F172A] tracking-tight text-2xl leading-none">
                Bienvenida de nuevo
              </h1>
              <p className="text-xs font-bold text-[#64748B] uppercase tracking-widest">
                Estado del club: Activo
              </p>
            </div>

            {/* Avatar del usuario — iniciales reales o avatar */}
            <Avatar src={null} name={session.user.name ?? "Usuario"} size="md" />
          </header>

          {/* Contenido de la ruta */}
          <div className="grow p-10 overflow-y-auto">{children}</div>
        </main>
      </div>
    );
  });
}
