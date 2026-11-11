import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { requireRole } from "../../lib/permissions";
import MotionWrapper from "../../components/ui/MotionWrapper";

const STATS = [
  { label: "Atletas", value: "48", trend: "+3 este mes", color: "text-[#F472B6]" },
  { label: "Clases Hoy", value: "4", trend: "Próxima 16:00", color: "text-[#A78BFA]" },
  { label: "Asistencia", value: "92%", trend: "Excelente", color: "text-[#60A5FA]" },
  { label: "Pendientes", value: "2", trend: "Revisar", color: "text-rose-500" },
];

const MILESTONES = [
  { title: "Gala de Verano", date: "15 Dic", type: "Evento" },
  { title: "Examen Nivel 2", date: "20 Dic", type: "Evaluación" },
  { title: "Cierre Año", date: "30 Dic", type: "Celebración" },
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["OWNER", "ADMIN", "COACH"], "/dashboard/profile");

  return (
    <div className="flex flex-col gap-8">
      <MotionWrapper>
        <div className="grid md:grid-cols-4 gap-6">
          {STATS.map((stat) => (
            <div key={stat.label} className="card">
              <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-2">
                {stat.label}
              </p>
              <h3 className={`text-3xl font-black ${stat.color} leading-none mb-2`}>
                {stat.value}
              </h3>
              <p className="text-xs font-bold text-[#0F172A]">{stat.trend}</p>
            </div>
          ))}
        </div>
      </MotionWrapper>

      <div className="grid lg:grid-cols-3 gap-6">
        <MotionWrapper delay={0.2} className="lg:col-span-2 flex">
          <div className="card flex-grow flex flex-col h-full min-h-[320px]">
            <h3 className="font-black text-[#0F172A] text-xl mb-4">Actividad Reciente</h3>
            <div className="flex-grow flex items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl bg-[#F8FAFC]/50">
              <p className="text-[#64748B] font-medium text-sm">Cargando eventos del club...</p>
            </div>
          </div>
        </MotionWrapper>

        <MotionWrapper delay={0.3} className="flex">
          <div className="card flex-grow flex flex-col h-full min-h-[320px]">
            <h3 className="font-black text-[#0F172A] text-xl mb-4">Próximos Hitos</h3>
            <div className="flex flex-col gap-3">
              {MILESTONES.map((h) => (
                <div
                  key={h.title}
                  className="flex items-center gap-4 p-4 rounded-[16px] bg-[#FDF2F8] border border-pink-100/50 transition-transform hover:-translate-y-1"
                >
                  <div className="w-12 h-12 rounded-xl bg-white flex flex-col items-center justify-center shadow-sm">
                    <span className="text-[10px] font-black text-[#F472B6] uppercase leading-none mb-1">
                      {h.date.split(" ")[1]}
                    </span>
                    <span className="text-sm font-black text-[#0F172A] leading-none">
                      {h.date.split(" ")[0]}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{h.title}</p>
                    <p className="text-[10px] font-bold text-[#F472B6] uppercase mt-1">{h.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </MotionWrapper>
      </div>
    </div>
  );
}
