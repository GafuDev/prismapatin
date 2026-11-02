"use client";

/**
 * LazyProfileWidgets.tsx
 *
 * Wrappers con dynamic import (ssr: false) para ProfileBadges y ProfileActivity.
 * Mejora el LCP inicial del perfil al diferir la carga de los widgets pesados
 * hasta que el cliente los necesita (lazy hydration).
 *
 * USO: importa LazyProfileBadges / LazyProfileActivity en lugar de los componentes
 * directos en cualquier page que quiera diferir su carga.
 */

import dynamic from "next/dynamic";

// ─── Skeleton reutilizable ────────────────────────────────────────────────────
function BadgeSkeleton() {
  return (
    <div
      className="bg-white rounded-4xl border border-pink-50 p-8 animate-pulse"
      aria-busy="true"
      aria-label="Cargando insignias…"
    >
      <div className="h-3 bg-pink-100 rounded w-24 mb-5" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-14 h-14 rounded-2xl bg-pink-50" />
        ))}
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div
      className="bg-white rounded-4xl border border-pink-50 p-8 animate-pulse space-y-4"
      aria-busy="true"
      aria-label="Cargando actividad…"
    >
      <div className="h-3 bg-pink-100 rounded w-32" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex justify-between items-center">
          <div className="h-3 bg-slate-100 rounded w-48" />
          <div className="h-3 bg-pink-100 rounded w-10" />
        </div>
      ))}
    </div>
  );
}

// ─── Exports lazy ─────────────────────────────────────────────────────────────

export const LazyProfileBadges = dynamic(() => import("./ProfileBadges"), {
  loading: BadgeSkeleton,
  ssr: false
});

export const LazyProfileActivity = dynamic(() => import("./ProfileActivity"), {
  loading: ActivitySkeleton,
  ssr: false
});

