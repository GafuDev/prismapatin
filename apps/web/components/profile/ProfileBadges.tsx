/**
 * ProfileBadges.tsx
 *
 * Async Server Component: consulta directamente en base de datos
 * las insignias del miembro y soporta streaming con Suspense.
 */
import React from "react";
import { prisma } from "@repo/db";

interface Props {
  memberId: string;
  tenantId: string;
}

/**
 * Skeleton local accesible (WCAG AA) para streaming Suspense.
 * Define min-height por breakpoint para evitar Content Layout Shift (CLS).
 */
export function BadgesSkeleton() {
  return (
    <div
      role="status"
      className="bg-white rounded-4xl border border-pink-50 p-8 animate-pulse min-h-55 md:min-h-65"
      aria-busy="true"
      aria-label="Cargando insignias…"
    >
      <div className="h-4 bg-pink-100 rounded w-28 mb-6" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div className="w-14 h-14 rounded-2xl bg-pink-50" />
            <div className="h-2 bg-slate-100 rounded w-10" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function ProfileBadges({ memberId, tenantId }: Props) {
  // Query con aislamiento multi-tenant estricto
  const badges = await prisma.memberBadge.findMany({
    where: {
      memberId,
      member: { tenantId }
    },
    include: { badge: true },
    orderBy: { awardedAt: "desc" }
  });

  return (
    <div className="bg-white rounded-4xl border border-pink-50 shadow-sm overflow-hidden min-h-55 md:min-h-65">
      <div className="px-8 py-5 border-b border-pink-50">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Insignias</h3>
      </div>

      <div className="p-6">
        {badges.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <p className="text-4xl">🎖️</p>
            <p className="text-sm font-bold text-slate-400">¡Tus primeras insignias te esperan!</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {badges.map((mb) => (
              <div
                key={mb.badge.id}
                className="group flex flex-col items-center gap-2"
                title={mb.badge.description ?? mb.badge.name}
              >
                <div className="w-14 h-14 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
                  {mb.badge.icon}
                </div>
                <span className="text-[9px] font-black text-slate-400 uppercase text-center leading-tight">
                  {mb.badge.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
