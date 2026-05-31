/**
 * ProfileScoreCard.tsx
 *
 * Tarjeta destacada del puntaje total de la patinadora.
 * Es lo primero que debe ver el usuario al entrar a su perfil:
 * su energía acumulada en un número grande y claro.
 *
 * Recibe el score como prop para mantenerlo como componente puro (sin fetching).
 */
"use client";

import React from "react";

interface Props {
  score: number;
}

export default function ProfileScoreCard({ score }: Props) {
  return (
    // Tarjeta con gradiente rosa → violeta, siguiendo la paleta Prisma
    <div className="relative overflow-hidden bg-gradient-to-br from-[#F472B6] to-[#A78BFA] rounded-[2rem] p-8 text-white shadow-lg shadow-pink-200/50">
      {/* Círculo decorativo de fondo para darle profundidad visual */}
      <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -right-2 -bottom-8 w-20 h-20 rounded-full bg-white/10" />

      <div className="relative space-y-1">
        {/* Etiqueta de categoría: siempre en mayúscula, tamaño mínimo */}
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70">
          ⭐ Score Total
        </p>
        {/* El número grande: el corazón emocional de la pantalla */}
        <p className="text-6xl font-black tabular-nums leading-none">
          {score.toLocaleString("es-CL")}
        </p>
        <p className="text-sm font-medium text-white/80">puntos acumulados</p>
      </div>
    </div>
  );
}
