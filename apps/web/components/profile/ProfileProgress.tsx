/**
 * ProfileProgress.tsx
 *
 * Barras de progreso por habilidades técnicas del patinaje.
 * Visualiza cuánto ha avanzado la patinadora en cada skill,
 * agrupadas por nivel para que sea fácil ver el camino.
 *
 * Los datos vienen del modelo Progress + Skill en Prisma.
 */
"use client";

import * as React from "react";

// Tipo de un registro de progreso tal como llega desde la BD
interface ProgressItem {
  skill: {
    id: string;
    name: string;
    level: number;
  };
  score: number; // 0-100
}

interface Props {
  items: ProgressItem[];
}

export default function ProfileProgress({ items }: Props) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-[2rem] border border-slate-100 p-8 text-center space-y-2">
        <p className="text-3xl">⛸️</p>
        <p className="text-sm font-bold text-slate-400">Aún sin habilidades registradas.</p>
        <p className="text-xs text-slate-300">Tu coach comenzará a trackear tu progreso pronto.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-8 py-5 border-b border-slate-100">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          Habilidades Técnicas
        </h3>
      </div>

      <div className="p-6 space-y-4">
        {items.map(({ skill, score }) => (
          <div key={skill.id} className="space-y-1.5">
            <div className="flex justify-between items-center">
              <div>
                {/* Nivel como badge pequeño */}
                <span className="text-[9px] font-black text-brand-secondary uppercase mr-2">
                  N{skill.level}
                </span>
                <span className="text-sm font-bold text-slate-700">{skill.name}</span>
              </div>
              {/* Porcentaje con color de marca para que resalte */}
              <span className="text-sm font-black text-brand-primary">{score}%</span>
            </div>

            {/* Barra de progreso: fondo gris claro, relleno gradiente marca */}
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-700"
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
