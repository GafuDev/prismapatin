import * as React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { requireRole } from "../../../lib/permissions";
import MotionWrapper from "../../../components/ui/MotionWrapper";

// Dinámico para traer la información más reciente
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/settings");
  }

  // Protección de ruta: Solo OWNER y ADMIN pueden acceder a la configuración
  requireRole(session, ["OWNER", "ADMIN"], "/dashboard/profile");

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      <div className="space-y-1">
        <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Configuración</h2>
        <p className="text-[#64748B] font-medium text-sm">
          Gestiona el branding y las preferencias del club.
        </p>
      </div>

      <MotionWrapper>
        <div className="card p-0! overflow-hidden divide-y divide-slate-100">
          {/* Perfil */}
          <div className="p-10 space-y-8">
            <h3 className="font-bold text-[#0F172A] uppercase tracking-widest text-xs">
              Información del Club
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest ml-1">
                  Nombre del Club
                </label>
                <input
                  type="text"
                  placeholder="Prisma Patín"
                  className="w-full px-6 py-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-slate-100 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/20 transition-all outline-none text-sm font-medium text-[#0F172A]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[#64748B] uppercase tracking-widest ml-1">
                  Correo de Contacto
                </label>
                <input
                  type="email"
                  placeholder="contacto@prismapatin.cl"
                  className="w-full px-6 py-3.5 rounded-2xl bg-[#F8FAFC]/50 border border-slate-100 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/20 transition-all outline-none text-sm font-medium text-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Notificaciones */}
          <div className="p-10 space-y-8">
            <h3 className="font-bold text-[#0F172A] uppercase tracking-widest text-xs">
              Preferencias
            </h3>
            <div className="space-y-4">
              {[
                {
                  label: "Notificaciones de clases",
                  desc: "Recibir avisos de horarios y cambios.",
                },
                { label: "Newsletter mensual", desc: "Novedades y tips del club." },
              ].map((pref) => (
                <div
                  key={pref.label}
                  className="flex items-center justify-between p-4 rounded-2xl hover:bg-brand-primary/5 transition-colors"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{pref.label}</p>
                    <p className="text-xs text-[#64748B]">{pref.desc}</p>
                  </div>
                  <div className="w-12 h-6 bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full relative shadow-sm">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-8 bg-[#F8FAFC]/50 flex justify-end">
            <button type="button" className="button primary">
              Guardar Cambios
            </button>
          </div>
        </div>
      </MotionWrapper>
    </div>
  );
}
