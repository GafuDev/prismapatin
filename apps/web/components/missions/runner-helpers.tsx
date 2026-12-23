import * as React from "react";
import { Check } from "lucide-react";
import Swal from "sweetalert2";

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export async function askFinishConfirmation(): Promise<boolean> {
  const res = await Swal.fire({
    title: "¿Finalizar misión?",
    text: "Se guardará tu progreso y recibirás la XP.",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Finalizar",
    cancelButtonText: "Continuar",
    customClass: {
      confirmButton: "px-6 py-2 rounded-xl bg-[var(--brand-primary)] text-white font-bold",
      cancelButton: "px-6 py-2 rounded-xl bg-slate-100 text-slate-600 font-bold ml-2",
    },
    buttonsStyling: false,
  });
  return Boolean(res.isConfirmed);
}

export function SeriesBtn({
  done,
  isNext,
  idx,
  onToggle,
}: {
  done: boolean;
  isNext?: boolean;
  idx: number;
  onToggle: () => void;
}) {
  const activeCls = "bg-green-500 text-white shadow-md scale-105";
  const nextCls =
    "bg-white border-2 border-[var(--brand-primary,#F472B6)] text-[var(--brand-primary,#F472B6)] ring-2 ring-[var(--brand-primary,#F472B6)]/25";
  const idleCls = "bg-white border-2 border-slate-200 text-slate-400 hover:border-slate-400";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Serie ${idx + 1}${done ? " completada" : isNext ? " siguiente" : ""}`}
      className={`w-12 h-12 rounded-xl flex items-center justify-center text-xs font-black transition-all cursor-pointer ${
        done ? activeCls : isNext ? nextCls : idleCls
      }`}
    >
      {done ? <Check className="w-5 h-5" /> : idx + 1}
    </button>
  );
}

export function RunnerTimer({
  elapsed,
  totalExpected,
  isOvertime,
}: {
  elapsed: number;
  totalExpected: number | null;
  isOvertime: boolean;
}) {
  const bg = isOvertime ? "bg-rose-50 border-rose-200" : "bg-slate-50 border-slate-100";
  const txt = isOvertime ? "text-rose-600" : "text-slate-800";
  const sub = totalExpected
    ? isOvertime
      ? `+${formatTime(elapsed - totalExpected)} excedido`
      : `de ${formatTime(totalExpected)}`
    : null;
  return (
    <div className={`p-6 text-center border-b ${bg}`}>
      <p className={`text-6xl md:text-7xl font-black tabular-nums ${txt}`}>{formatTime(elapsed)}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}
