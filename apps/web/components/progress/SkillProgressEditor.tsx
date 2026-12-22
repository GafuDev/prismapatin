/**
 * SkillProgressEditor.tsx
 *
 * FASE 3 — Componente de edición de progreso para el coach.
 *
 * Permite al coach actualizar el puntaje de una habilidad técnica
 * directamente desde la pantalla de progreso, sin formularios complejos.
 *
 * DISEÑO: sistema de diseño Prisma Patín (90% claro, acentos rosa).
 *   - Slider simple para ajustar el puntaje (0-100)
 *   - Botones de acceso rápido: 25%, 50%, 75%, 100%
 *   - Feedback visual al guardar
 *
 * FLUJO:
 * 1. Coach ajusta el slider o elige un preset
 * 2. Hace clic en "Guardar"
 * 3. updateSkillProgress() se ejecuta → registra el progreso
 *    → si llegó a 100, Motor 2 dispara puntos automáticos
 *    → si el nivel está completo, badge + puntos adicionales
 * 4. La página de progreso se refresca (revalidatePath)
 */
"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateSkillProgress } from "../../app/actions/progress-actions";

const QUICK_SCORES = [
  { label: "25%", value: 25 },
  { label: "50%", value: 50 },
  { label: "75%", value: 75 },
  { label: "✓ 100%", value: 100 }
] as const;

interface Props {
  memberId: string;
  skillId: string;
  skillName: string;
  currentScore: number; // puntaje actual para mostrar el estado inicial
}

export default function SkillProgressEditor({ memberId, skillId, skillName, currentScore }: Props) {
  const router = useRouter();
  // Valor del slider — inicia con el puntaje actual de la patinadora
  const [score, setScore] = useState(currentScore);
  // Controlamos si el panel de edición está abierto
  const [editing, setEditing] = useState(false);
  // Feedback después de guardar
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      try {
        const result = await updateSkillProgress(memberId, skillId, score);
        if (result.success) {
          // Mensaje distinto si completó el skill
          setFeedback(score === 100 ? "🎉 ¡Habilidad completada!" : "✓ Guardado");
          router.refresh();
          setTimeout(() => {
            setFeedback(null);
            setEditing(false);
          }, 1800);
        }
      } catch {
        setFeedback("❌ Error al guardar");
        setTimeout(() => setFeedback(null), 2000);
      }
    });
  };

  // Si no estamos editando, mostramos solo la barra con un botón de edición sutil
  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="w-full text-left group"
        title={`Editar: ${skillName}`}
      >
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-sm font-bold text-slate-700">{skillName}</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-brand-primary">{currentScore}%</span>
            {/* Lápiz de edición, solo visible en hover */}
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-slate-400 font-bold">
              ✏️ editar
            </span>
          </div>
        </div>
        {/* Barra de progreso visual */}
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              currentScore === 100
                ? "bg-gradient-to-r from-brand-primary to-brand-secondary"
                : "bg-gradient-to-r from-brand-primary to-brand-primary/50"
            }`}
            style={{ width: `${currentScore}%` }}
          />
        </div>
        {/* Indicador de completada */}
        {currentScore === 100 && (
          <p className="text-[9px] font-black text-brand-secondary uppercase tracking-widest mt-1">
            ✓ Completada
          </p>
        )}
      </button>
    );
  }

  // Panel de edición expandido
  return (
    <div className="bg-brand-primary/5 rounded-2xl p-4 space-y-4 border border-brand-primary/20">
      <div className="flex justify-between items-center">
        <p className="text-sm font-black text-slate-800">{skillName}</p>
        <span className="text-2xl font-black text-brand-primary">{score}%</span>
      </div>

      {/* Slider principal */}
      <input
        title={`Ajustar progreso de ${skillName}`}
        type="range"
        min={0}
        max={100}
        step={5}
        value={score}
        onChange={(e) => setScore(Number(e.target.value))}
        className="w-full accent-[var(--brand-primary)] cursor-pointer"
      />

      {/* Botones de acceso rápido a valores comunes */}
      <div className="flex gap-2">
        {QUICK_SCORES.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setScore(value)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all ${
              score === value
                ? "bg-brand-primary text-white shadow-sm"
                : "bg-white text-slate-500 border border-slate-100 hover:border-brand-primary/20"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Acciones: Cancelar + Guardar */}
      {feedback ? (
        // Feedback de guardado — reemplaza los botones brevemente
        <p className="text-center text-sm font-bold text-brand-secondary py-1">{feedback}</p>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditing(false);
              setScore(currentScore);
            }}
            className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-500 text-xs font-bold hover:bg-slate-50 transition-all min-h-[44px]"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={isPending || score === currentScore}
            className="flex-1 py-2 rounded-xl bg-brand-primary text-white text-xs font-black shadow-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[44px]"
          >
            {isPending ? "Guardando..." : "Guardar"}
          </button>
        </div>
      )}
    </div>
  );
}
