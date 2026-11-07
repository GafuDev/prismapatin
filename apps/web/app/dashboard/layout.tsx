/**
 * layout.tsx (dashboard)
 *
 * Layout compartido por todas las rutas del dashboard.
 * Estilo "Glide": Sidebar fijo a la izquierda, area de contenido con tarjeta grande blanca.
 *
 * El avatar del header usa las iniciales reales del usuario de la sesion (Oct 2026).
 */
import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { headers } from "next/headers";
import Sidebar from "../../components/dashboard/Sidebar";
import { runWithCorrelationId } from "../../lib/correlation";

/** Calcula iniciales a partir del nombre completo. Fallback: "??" */
function getInitials(name?: string | null): string {
  if (!name) return "??";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.[0] ?? "?").toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const correlationId =
    headersList.get("x-correlation-id") ||
    headersList.get("x-request-id") ||
    crypto.randomUUID();

  return runWithCorrelationId(correlationId, async () => {
    const session = await getServerSession(authOptions);
    const initials = getInitials(session?.user?.name);

    return (
      // El body ya tiene el fondo y el gradiente de globals.css
      <div className="min-h-screen w-full flex p-4 gap-6 box-border">
        {/* SIDEBAR: fijo a la izquierda */}
        <Sidebar />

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

            {/* Avatar del usuario — iniciales reales de la sesion */}
            <div
              aria-label={`Avatar de ${session?.user?.name ?? "usuario"}`}
              className="w-12 h-12 rounded-full bg-linear-to-br from-[#F472B6] to-[#A78BFA] border-2 border-white shadow-md shadow-pink-200/50 flex items-center justify-center text-white font-black text-sm uppercase select-none"
            >
              {initials}
            </div>
          </header>

          {/* Contenido de la ruta */}
          <div className="grow p-10 overflow-y-auto">{children}</div>
        </main>
      </div>
    );
  });
}
