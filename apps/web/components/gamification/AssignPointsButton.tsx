/**
 * AssignPointsButton.tsx
 *
 * FASE 2 — Botón de asignación de puntos (Motor 1 / Coach).
 *
 * Este componente es el punto de contacto entre el coach y la gamificación.
 * Permite asignar puntos manuales a una patinadora con un flujo simple:
 *
 * 1. El coach hace clic en "+ Puntos"
 * 2. Aparece un modal ligero con opciones de puntos y razón
 * 3. Se llama a assignManualPoints() via Server Action
 * 4. Se muestra feedback visual inmediato (emoji + mensaje)
 *
 * DISEÑO: fondo claro, acento rosa, tarjeta blanca — sin modo oscuro.
 */
"use client";

import React, { useState, useTransition } from "react";
import { assignManualPoints } from "../../app/actions/gamification-actions";

// Opciones de puntos predefinidas para agilizar la asignación
// El coach no necesita escribir un número — elige el contexto y listo
const POINT_OPTIONS = [
  { points: 10, label: "Esfuerzo", emoji: "💪" },
  { points: 20, label: "Actitud", emoji: "😊" },
  { points: 30, label: "Constancia", emoji: "🔥" },
  { points: 50, label: "Logro especial", emoji: "🏅" },
  { points: 100, label: "Hito del mes", emoji: "⭐" }
] as const;

interface Props {
  memberId: string;
  memberName: string;
}

export default function AssignPointsButton({ memberId, memberName }: Props) {
  // Controlamos la visibilidad del panel con estado local
  const [open, setOpen] = useState(false);
  // La opción seleccionada por el coach
  const [selected, setSelected] = useState<(typeof POINT_OPTIONS)[number] | null>(null);
  // Razón custom opcional — el coach puede personalizar el mensaje
  const [reason, setReason] = useState("");
  // Feedback visual después de asignar
  const [feedback, setFeedback] = useState<{ emoji: string; text: string } | null>(null);
  // useTransition para mostrar estado de carga sin bloquear la UI
  const [isPending, startTransition] = useTransition();

  // Al confirmar, llamamos al Server Action y manejamos el feedback
  const handleAssign = () => {
    if (!selected) return;

    // La razón puede ser la del preset o la personalizada por el coach
    const finalReason = reason.trim() || selected.label;

    startTransition(async () => {
      try {
        const result = await assignManualPoints(memberId, selected.points, finalReason);

        if (!result?.success) {
          setFeedback({ emoji: "❌", text: "No se pudo asignar. Intenta de nuevo." });
          return;
        }

        // Feedback positivo con el nuevo total
        setFeedback({
          emoji: selected.emoji,
          text: `¡${selected.points} pts asignados! Total: ${result.data?.newTotal} pts`
        });

        // Reseteamos el formulario y cerramos tras 2 segundos
        setTimeout(() => {
          setFeedback(null);
          setOpen(false);
          setSelected(null);
          setReason("");
        }, 2000);
      } catch {
        setFeedback({ emoji: "❌", text: "No se pudo asignar. Intenta de nuevo." });
      }
    });
  };

  return (
    <>
      {/* Botón principal — rosa Prisma, compacto */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-[#F472B6] text-white text-xs font-black rounded-xl shadow-sm shadow-pink-200/50 hover:bg-pink-500 transition-all hover:scale-105 active:scale-95"
      >
        ⭐ +Puntos
      </button>

      {/* Modal ligero — solo aparece cuando open=true */}
      {open && (
        // Overlay oscuro semitransparente para enfocar el modal
        <div
          className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="bg-white rounded-[2rem] shadow-2xl shadow-pink-100/60 border border-pink-50 p-8 w-full max-w-sm space-y-6 animate-in zoom-in-95 duration-200">
            {/* Cabecera del modal */}
            <div>
              <h3 className="text-xl font-black text-slate-900">Asignar Puntos</h3>
              <p className="text-sm text-slate-400 font-medium mt-1">a {memberName}</p>
            </div>

            {/* Feedback inmediato si ya se asignó */}
            {feedback ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-5xl">{feedback.emoji}</p>
                <p className="text-sm font-bold text-slate-700">{feedback.text}</p>
              </div>
            ) : (
              <>
                {/* Grid de opciones de puntos */}
                <div className="grid grid-cols-3 gap-2">
                  {POINT_OPTIONS.map((opt) => (
                    <button
                      key={opt.points}
                      onClick={() => setSelected(opt)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all text-center ${
                        selected?.points === opt.points
                          ? "border-[#F472B6] bg-pink-50 scale-105"
                          : "border-slate-100 hover:border-pink-200 hover:bg-pink-50/30"
                      }`}
                    >
                      <span className="text-xl">{opt.emoji}</span>
                      <span className="text-[10px] font-black text-slate-600 uppercase leading-tight">
                        {opt.label}
                      </span>
                      <span className="text-sm font-black text-[#F472B6]">+{opt.points}</span>
                    </button>
                  ))}
                </div>

                {/* Campo de razón personalizada (opcional) */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">
                    Nota del coach (opcional)
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={selected?.label ?? "Ej: excelente actitud hoy"}
                    maxLength={200}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-medium focus:border-[#F472B6] focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                  />
                </div>

                {/* Acciones del modal */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setOpen(false)}
                    className="flex-1 py-3 rounded-xl border border-slate-100 text-slate-500 text-sm font-bold hover:bg-slate-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleAssign}
                    disabled={!selected || isPending}
                    className="flex-1 py-3 rounded-xl bg-[#F472B6] text-white text-sm font-black shadow-sm shadow-pink-200/50 hover:bg-pink-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {isPending ? "Guardando..." : "Confirmar"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
