import React from "react";
import MotionWrapper from "../../../components/ui/MotionWrapper";

export default function SettingsPage() {
  return (
    <div className="space-y-10 max-w-4xl">
      <div className="space-y-1">
        <h2 className="text-3xl font-black text-main-black tracking-tight">Configuración</h2>
        <p className="text-main-gray font-medium">Gestiona tu perfil y preferencias de la cuenta.</p>
      </div>

      <MotionWrapper>
        <div className="bg-white rounded-[2.5rem] border border-pink-50 shadow-sm overflow-hidden divide-y divide-pink-50">
          {/* Perfil */}
          <div className="p-10 space-y-8">
            <h3 className="font-bold text-main-black uppercase tracking-widest text-xs">Información Personal</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-main-gray uppercase tracking-widest ml-1">Nombre Completo</label>
                <input type="text" placeholder="Jane Doe" className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-main-gray uppercase tracking-widest ml-1">Correo Electrónico</label>
                <input type="email" placeholder="jane@prismapatin.cl" className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium" />
              </div>
            </div>
          </div>

          {/* Notificaciones */}
          <div className="p-10 space-y-8">
            <h3 className="font-bold text-main-black uppercase tracking-widest text-xs">Preferencias</h3>
            <div className="space-y-4">
              {[
                { label: "Notificaciones de clases", desc: "Recibir avisos de horarios y cambios." },
                { label: "Newsletter mensual", desc: "Novedades y tips del club." },
              ].map((pref) => (
                <div key={pref.label} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="text-sm font-bold text-main-black">{pref.label}</p>
                    <p className="text-xs text-main-gray">{pref.desc}</p>
                  </div>
                  <div className="w-12 h-6 bg-primary rounded-full relative">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-10 bg-pink-50/20 flex justify-end">
            <button className="bg-primary text-white px-10 py-3.5 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all">
              Guardar Cambios
            </button>
          </div>
        </div>
      </MotionWrapper>
    </div>
  );
}
