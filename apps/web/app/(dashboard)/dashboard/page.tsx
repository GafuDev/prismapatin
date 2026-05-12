import React from "react";
import MotionWrapper from "../../../components/ui/MotionWrapper";

export default function DashboardPage() {
  return (
    <div className="space-y-10">
      <MotionWrapper>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { label: "Atletas", value: "48", trend: "+3 este mes", color: "text-primary" },
            { label: "Clases Hoy", value: "4", trend: "Próxima 16:00", color: "text-secondary" },
            { label: "Asistencia", value: "92%", trend: "Excelente", color: "text-accent" },
            { label: "Pendientes", value: "2", trend: "Revisar", color: "text-rose-500" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white p-6 rounded-3xl border border-pink-50 shadow-sm hover:shadow-md transition-all">
              <p className="text-xs font-bold text-main-gray uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className={`text-3xl font-black ${stat.color}`}>{stat.value}</h3>
              <p className="text-[10px] font-bold text-main-gray mt-2">{stat.trend}</p>
            </div>
          ))}
        </div>
      </MotionWrapper>

      <div className="grid lg:grid-cols-3 gap-8">
        <MotionWrapper delay={0.2} className="lg:col-span-2">
          <div className="bg-white p-8 rounded-[2.5rem] border border-pink-50 shadow-sm h-96 flex flex-col justify-between">
            <h3 className="font-black text-main-black text-xl">Actividad Reciente</h3>
            <div className="flex-grow flex items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl mt-6">
              <p className="text-main-gray font-medium italic text-sm">Cargando eventos del club...</p>
            </div>
          </div>
        </MotionWrapper>

        <MotionWrapper delay={0.3}>
          <div className="bg-white p-8 rounded-[2.5rem] border border-pink-50 shadow-sm h-96 flex flex-col justify-between">
             <h3 className="font-black text-main-black text-xl">Próximos Hitos</h3>
             <div className="space-y-4 mt-6">
               {[
                 { title: "Gala de Verano", date: "15 Dic", type: "Evento" },
                 { title: "Examen Nivel 2", date: "20 Dic", type: "Evaluación" },
                 { title: "Cierre Año", date: "30 Dic", type: "Celebración" },
               ].map((h) => (
                 <div key={h.title} className="flex items-center gap-4 p-4 rounded-2xl bg-pink-50/50 border border-pink-100/50">
                   <div className="w-10 h-10 rounded-xl bg-white flex flex-col items-center justify-center shadow-sm">
                     <span className="text-[10px] font-black text-primary uppercase">{h.date.split(" ")[1]}</span>
                     <span className="text-sm font-black text-main-black">{h.date.split(" ")[0]}</span>
                   </div>
                   <div>
                     <p className="text-sm font-bold text-main-black">{h.title}</p>
                     <p className="text-[10px] font-bold text-primary uppercase">{h.type}</p>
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
