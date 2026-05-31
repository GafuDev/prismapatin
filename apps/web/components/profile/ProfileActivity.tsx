/**
 * ProfileActivity.tsx
 *
 * Muestra los últimos eventos de puntos de la patinadora (su historial reciente).
 * Da contexto de "por qué" tiene los puntos que tiene: motivacional y transparente.
 *
 * Diseño: lista limpia con íconos de tipo de evento (manual vs. sistema).
 */
"use client";

import React from "react";

// Definimos el tipo de un evento de puntos tal como lo devuelve la BD
interface PointEvent {
  id: string;
  points: number;
  reason: string;
  type: string; // "manual" | "system"
  createdAt: Date;
}

interface Props {
  events: PointEvent[];
}

export default function ProfileActivity({ events }: Props) {
  // Si no hay actividad todavía, mostramos un estado vacío motivador
  if (events.length === 0) {
    return (
      <div className="bg-white rounded-[2rem] border border-pink-50 p-8 text-center space-y-2">
        <p className="text-3xl">🏁</p>
        <p className="text-sm font-bold text-slate-400">Tu historia comienza pronto.</p>
        <p className="text-xs text-slate-300">
          Habla con tu coach para recibir tus primeros puntos.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2rem] border border-pink-50 shadow-sm overflow-hidden">
      {/* Cabecera de la sección */}
      <div className="px-8 py-5 border-b border-pink-50">
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          Actividad Reciente
        </h3>
      </div>

      {/* Lista de eventos */}
      <ul className="divide-y divide-slate-50">
        {events.map((event) => (
          <li
            key={event.id}
            className="flex items-center justify-between px-8 py-4 hover:bg-pink-50/20 transition-colors"
          >
            <div className="flex items-center gap-3">
              {/* Ícono según el origen del punto */}
              <span
                className="text-lg"
                title={event.type === "manual" ? "Asignado por coach" : "Automático"}
              >
                {event.type === "manual" ? "🏅" : "⚡"}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-700">{event.reason}</p>
                {/* Fecha formateada en español */}
                <p className="text-[10px] text-slate-400 font-medium">
                  {new Date(event.createdAt).toLocaleDateString("es-CL", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </p>
              </div>
            </div>
            {/* Puntos ganados destacados en rosa */}
            <span className="text-lg font-black text-[#F472B6]">+{event.points}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
