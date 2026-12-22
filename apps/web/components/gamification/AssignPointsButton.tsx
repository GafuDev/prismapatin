"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { assignManualPoints } from "../../app/actions/gamification-actions";

const POINT_OPTIONS = [
  { points: 10, label: "Esfuerzo", emoji: "💪" },
  { points: 20, label: "Actitud", emoji: "😊" },
  { points: 30, label: "Asistencia", emoji: "📅" },
  { points: 50, label: "Hito Técnico", emoji: "⛸️" },
  { points: 100, label: "Medalla / Podio", emoji: "🥇" },
  { points: 15, label: "Compañerismo", emoji: "🤝" }
];

interface Props {
  memberId: string;
  memberName: string;
}

export default function AssignPointsButton({ memberId, memberName }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<(typeof POINT_OPTIONS)[0] | null>(null);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ emoji: string; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleAssign = () => {
    if (!selected) return;

    startTransition(async () => {
      try {
        const finalReason = reason.trim() || selected.label;
        const result = await assignManualPoints(memberId, selected.points, finalReason);

        if (!result.success) {
          setFeedback({ emoji: "❌", text: "No se pudo asignar. Intenta de nuevo." });
          return;
        }

        setFeedback({
          emoji: selected.emoji,
          text: `¡${selected.points} pts asignados! Total: ${result.data?.newTotal} pts`
        });
        router.refresh();

        setTimeout(() => {
          setFeedback(null);
          setOpen(false);
          setSelected(null);
          setReason("");
        }, 1800);
      } catch {
        setFeedback({ emoji: "❌", text: "No se pudo asignar. Intenta de nuevo." });
      }
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center gap-1.5 px-3 py-2 text-white text-xs font-black rounded-xl shadow-xs hover:opacity-90 transition-all hover:scale-105 active:scale-95 min-h-[44px] cursor-pointer"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        ⭐ +Puntos
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="bg-white rounded-4xl shadow-2xl border border-slate-100 p-6 md:p-8 w-full max-w-sm space-y-5 animate-in zoom-in-95 duration-200">
            <div>
              <h3 className="text-xl font-black text-slate-900">Asignar Puntos</h3>
              <p className="text-sm text-slate-400 font-medium mt-1">a {memberName}</p>
            </div>

            {feedback ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-5xl">{feedback.emoji}</p>
                <p className="text-sm font-bold text-slate-700">{feedback.text}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {POINT_OPTIONS.map((opt) => {
                    const isSel = selected?.points === opt.points;
                    return (
                      <button
                        key={opt.points}
                        onClick={() => setSelected(opt)}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-2xl border-2 transition-all text-center min-h-[44px] cursor-pointer ${
                          isSel
                            ? "bg-slate-50 scale-105 shadow-xs"
                            : "border-slate-100 hover:bg-slate-50/50"
                        }`}
                        style={{
                          borderColor: isSel ? "var(--brand-primary)" : undefined
                        }}
                      >
                        <span className="text-xl">{opt.emoji}</span>
                        <span className="text-[10px] font-black text-slate-600 uppercase leading-tight">
                          {opt.label}
                        </span>
                        <span className="text-xs font-black" style={{ color: "var(--brand-primary)" }}>
                          +{opt.points}
                        </span>
                      </button>
                    );
                  })}
                </div>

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
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm font-medium outline-none transition-all min-h-[44px]"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => setOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-100 text-slate-500 text-sm font-bold hover:bg-slate-50 transition-all min-h-[44px]"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleAssign}
                    disabled={!selected || isPending}
                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-black shadow-xs hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all min-h-[44px]"
                    style={{ backgroundColor: "var(--brand-primary)" }}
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
