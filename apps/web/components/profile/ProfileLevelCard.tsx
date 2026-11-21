/**
 * ProfileLevelCard.tsx
 *
 * Muestra el nivel de la patinadora a partir de su XP acumulada.
 * No contiene reglas de negocio: delega el calculo en level-service para que
 * la tabla oficial de niveles exista en un solo lugar.
 */
"use client";

import React from "react";
import { calculateLevelProgress } from "../../services/gamification/level-service";

interface Props {
  xp: number;
}

export default function ProfileLevelCard({ xp }: Props) {
  const progress = calculateLevelProgress(xp);
  const currentXp = progress.currentXp.toLocaleString("es-CL");
  const nextLevelXp = progress.nextLevelXp?.toLocaleString("es-CL") ?? null;

  return (
    <div className="bg-white rounded-[2rem] border border-pink-50 shadow-sm overflow-hidden">
      <div className="px-8 py-5 border-b border-pink-50">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
          Nivel y experiencia
        </p>
      </div>

      <div className="p-6 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-main-gray">
              Nivel actual
            </p>
            <p className="text-5xl font-black text-main-black leading-none">
              {progress.currentLevel}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-bold text-main-gray">XP actual</p>
            <p key={xp} className="text-2xl font-black text-secondary tabular-nums">{currentXp}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-main-gray">
              {progress.isMaxLevel ? "Nivel maximo alcanzado" : `Hacia nivel ${progress.nextLevel}`}
            </span>
            <span className="text-xs font-black text-primary">{progress.progressPercent}%</span>
          </div>

          {/* Barra visual del avance hacia el siguiente nivel oficial. */}
          <div className="h-3 bg-pink-50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700"
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-pink-50 border border-pink-100 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-main-gray">
              Siguiente nivel
            </p>
            <p className="text-lg font-black text-main-black tabular-nums">
              {nextLevelXp ? `${nextLevelXp} XP` : "Completado"}
            </p>
          </div>

          <div className="rounded-3xl bg-pink-50 border border-pink-100 p-4">
            <p className="text-[10px] font-black uppercase tracking-wider text-main-gray">
              Faltan
            </p>
            <p className="text-lg font-black text-main-black tabular-nums">
              {progress.xpForNextLevel.toLocaleString("es-CL")} XP
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
