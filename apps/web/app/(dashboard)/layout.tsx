import React from "react";
import Sidebar from "../../components/dashboard/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex p-4 gap-4">
      {/* SIDEBAR PERSISTENTE */}
      <Sidebar />

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-grow bg-white/50 backdrop-blur-sm border border-white rounded-[2.5rem] shadow-sm overflow-hidden flex flex-col">
        <header className="h-20 px-10 flex items-center justify-between border-b border-gray-100 bg-white/30">
          <div className="flex flex-col">
            <h1 className="font-black text-main-black tracking-tight text-xl">Bienvenida de nuevo</h1>
            <p className="text-[10px] font-bold text-main-gray uppercase tracking-widest">Estado del club: Activo</p>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-full bg-slate-100 border border-white shadow-sm flex items-center justify-center text-main-gray font-bold text-xs uppercase">
               JD
             </div>
          </div>
        </header>

        <div className="flex-grow p-10 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
