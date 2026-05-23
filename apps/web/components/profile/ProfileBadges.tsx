/**
 * ProfileBadges.tsx
 * 
 * Grid de insignias obtenidas por la patinadora.
 * Las badges son el reconocimiento visible de sus logros.
 * Si aún no tiene ninguna, mostramos un estado vacío motivador
 * en lugar de un espacio en blanco confuso.
 */
"use client";

import React from "react";

// Tipo mínimo que necesitamos para renderizar una badge
interface BadgeItem {
  badge: {
    id: string;
    icon: string;
    name: string;
    description?: string | null;
  };
  awardedAt: Date;
}

interface Props {
  badges: BadgeItem[];
}

export default function ProfileBadges({ badges }: Props) {
  return (
    <div className="bg-white rounded-[2rem] border border-pink-50 shadow-sm overflow-hidden">
      <div className="px-8 py-5 border-b border-pink-50">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Insignias</h3>
      </div>

      <div className="p-6">
        {badges.length === 0 ? (
          // Estado vacío: motivamos en vez de dejar un hueco
          <div className="py-8 text-center space-y-2">
            <p className="text-4xl">🎖️</p>
            <p className="text-sm font-bold text-slate-400">¡Tus primeras insignias te esperan!</p>
          </div>
        ) : (
          // Grid de badges: 4 columnas en mobile-first, compacto y limpio
          <div className="grid grid-cols-4 gap-4">
            {badges.map((mb) => (
              <div
                key={mb.badge.id}
                className="group flex flex-col items-center gap-2"
                title={mb.badge.description ?? mb.badge.name}
              >
                {/* Contenedor del ícono con fondo suave rosa */}
                <div className="w-14 h-14 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">
                  {mb.badge.icon}
                </div>
                {/* Nombre de la badge en texto muy pequeño */}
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
