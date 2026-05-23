/**
 * layout.tsx (dashboard)
 * 
 * Layout compartido por todas las rutas del dashboard.
 * Estilo "Glide": Sidebar fijo a la izquierda, área de contenido con tarjeta grande blanca.
 */
import React from "react";
import Sidebar from "../../components/dashboard/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    // El body ya tiene el fondo y el gradiente de globals.css, así que usamos transparente o fondo muy sutil aquí
    <div className="min-h-screen w-full flex p-4 gap-6 box-border">

      {/* SIDEBAR: fijo a la izquierda */}
      <Sidebar />

      {/* ÁREA PRINCIPAL: tarjeta contenedora */}
      <main className="flex-grow bg-white rounded-[24px] border border-slate-100 shadow-[0_4px_32px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col h-[calc(100vh-32px)]">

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

          {/* Avatar del usuario */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F472B6] to-[#A78BFA] border-2 border-white shadow-md shadow-pink-200/50 flex items-center justify-center text-white font-black text-sm uppercase">
            PP
          </div>
        </header>

        {/* Contenido de la ruta */}
        <div className="flex-grow p-10 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
