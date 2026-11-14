/**
 * ProfileActivity.tsx
 *
 * Async Server Component: consulta directamente en base de datos
 * la actividad reciente de puntos del miembro con soporte de streaming.
 */
import * as React from "react";
import { prisma } from "@repo/db";

interface Props {
  memberId: string;
  tenantId: string;
}

/**
 * Skeleton local accesible (WCAG AA) para streaming Suspense.
 * Define min-height por breakpoint para evitar Content Layout Shift (CLS).
 */
export function ActivitySkeleton() {
  return (
    <div
      role="status"
      className="bg-white rounded-4xl border border-slate-100 p-8 animate-pulse space-y-4 min-h-70 md:min-h-80"
      aria-busy="true"
      aria-label="Cargando actividad…"
    >
      <div className="h-4 bg-brand-primary/20 rounded w-36 mb-4" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex justify-between items-center py-2">
          <div className="space-y-2">
            <div className="h-3 bg-slate-100 rounded w-44 md:w-64" />
            <div className="h-2 bg-slate-50 rounded w-20" />
          </div>
          <div className="h-4 bg-brand-primary/20 rounded w-10" />
        </div>
      ))}
    </div>
  );
}

export default async function ProfileActivity({ memberId, tenantId }: Props) {
  // Query con aislamiento multi-tenant estricto
  const events = await prisma.pointLog.findMany({
    where: { memberId, tenantId },
    orderBy: { createdAt: "desc" },
    take: 10
  });

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-4xl border border-slate-100 p-8 text-center space-y-2 min-h-70 md:min-h-80 flex flex-col justify-center items-center">
        <p className="text-3xl">🏁</p>
        <p className="text-sm font-bold text-slate-400">Tu historia comienza pronto.</p>
        <p className="text-xs text-slate-300">
          Habla con tu coach para recibir tus primeros puntos.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-4xl border border-slate-100 shadow-sm overflow-hidden min-h-70 md:min-h-80">
      <div className="px-8 py-5 border-b border-slate-100">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          Actividad Reciente
        </h3>
      </div>

      <ul className="divide-y divide-slate-50">
        {events.map((event) => (
          <li
            key={event.id}
            className="flex items-center justify-between px-8 py-4 hover:bg-brand-primary/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span
                className="text-lg"
                title={event.type === "manual" ? "Asignado por coach" : "Automático"}
              >
                {event.type === "manual" ? "🏅" : "⚡"}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-700">{event.reason}</p>
                <p className="text-[10px] text-slate-400 font-medium" suppressHydrationWarning>
                  {new Date(event.createdAt).toLocaleDateString("es-CL", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </p>
              </div>
            </div>
            <span className="text-lg font-black text-brand-primary">+{event.points}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
