"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Check, Clock, Flag } from "lucide-react";
import { finishMissionAction } from "../../app/actions/mission-runner-actions";
import { toastSuccess, toastError } from "../../lib/confirm";
import { celebrateLevelUp, celebrateBadge } from "../../lib/celebrate";
import Swal from "sweetalert2";

export type RunnerExercise = {
  id: string;
  exerciseName: string;
  sets: number;
  reps: number | null;
  durationSec: number | null;
  restSec: number;
};

interface Props {
  memberMissionId: string;
  missionName: string;
  durationMinutes: number | null;
  exercises: RunnerExercise[];
  startedAtISO: string;
  resumeSeconds: number;
  resumeCompleted: Array<{ exerciseId: string; setIndex: number }>;
  onClose: () => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function askFinishConfirmation(): Promise<boolean> {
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

function SeriesBtn({ done, idx, onToggle }: { done: boolean; idx: number; onToggle: () => void }) {
  const activeCls = "bg-green-500 text-white shadow-md scale-105";
  const idleCls = "bg-white border-2 border-slate-200 text-slate-400 hover:border-slate-400";
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-12 h-12 rounded-xl flex items-center justify-center text-xs font-black transition-all ${
        done ? activeCls : idleCls
      }`}
    >
      {done ? <Check className="w-5 h-5" /> : idx + 1}
    </button>
  );
}

function ExerciseCard({
  ex,
  completed,
  onToggle,
}: {
  ex: RunnerExercise;
  completed: Set<string>;
  onToggle: (id: string, idx: number) => void;
}) {
  const detail = ex.durationSec ? `${ex.durationSec}s` : `${ex.reps ?? 0} reps`;
  return (
    <div className="bg-slate-50 rounded-2xl p-4">
      <p className="text-sm font-black text-slate-800">{ex.exerciseName}</p>
      <p className="text-[10px] text-slate-500 mb-3">
        {ex.sets} series × {detail} · descanso {ex.restSec}s
      </p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: ex.sets }, (_, i) => (
          <SeriesBtn
            key={i}
            done={completed.has(`${ex.id}:${i}`)}
            idx={i}
            onToggle={() => onToggle(ex.id, i)}
          />
        ))}
      </div>
    </div>
  );
}

function RunnerTimer({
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

function RunnerFooter({
  completedCount,
  totalSeries,
  isOvertime,
  isFinishing,
  onFinish,
}: {
  completedCount: number;
  totalSeries: number;
  isOvertime: boolean;
  isFinishing: boolean;
  onFinish: () => void;
}) {
  const pct = totalSeries === 0 ? 0 : (completedCount / totalSeries) * 100;
  return (
    <div className="p-4 border-t border-slate-100 bg-white space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-600">{completedCount} / {totalSeries} series</span>
        {isOvertime && (
          <span className="flex items-center gap-1 text-rose-600 font-bold">
            <Clock className="w-3 h-3" /> Tiempo excedido
          </span>
        )}
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full bg-green-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <button
        type="button"
        onClick={onFinish}
        disabled={isFinishing || completedCount === 0}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-white font-black disabled:opacity-50"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <Flag className="w-5 h-5" />
        {isFinishing ? "Guardando…" : "Finalizar misión"}
      </button>
    </div>
  );
}

function notifyFinishResult(
  res: { success: boolean; levelUp?: boolean; badgesAwarded?: string[] },
  missionName: string
) {
  if (res.levelUp) celebrateLevelUp();
  else if (res.badgesAwarded?.length) celebrateBadge();
  toastSuccess(`¡"${missionName}" completada!`);
}

export default function MissionRunner({
  memberMissionId,
  missionName,
  durationMinutes,
  exercises,
  startedAtISO,
  resumeSeconds,
  resumeCompleted,
  onClose,
}: Props) {
  const router = useRouter();
  const startedAtRef = useRef(new Date(startedAtISO).getTime());
  const [elapsed, setElapsed] = useState(resumeSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(3);
  const [completed, setCompleted] = useState<Set<string>>(
    new Set(resumeCompleted.map((c) => `${c.exerciseId}:${c.setIndex}`))
  );
  const [isFinishing, setIsFinishing] = useState(false);

  const totalExpected = durationMinutes ? durationMinutes * 60 : null;
  const isOvertime = totalExpected !== null && elapsed > totalExpected;
  const totalSeries = exercises.reduce((sum, ex) => sum + ex.sets, 0);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) { setCountdown(null); setIsRunning(true); return; }
    const t = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    if (!isRunning) return;
    const t = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 500);
    return () => clearInterval(t);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    const key = `mission-runner-${memberMissionId}`;
    const t = setInterval(() => {
      localStorage.setItem(key, JSON.stringify({ elapsed, completed: Array.from(completed) }));
    }, 5000);
    return () => clearInterval(t);
  }, [isRunning, elapsed, completed, memberMissionId]);

  useEffect(() => {
    if (isRunning && completed.size === totalSeries && totalSeries > 0) void handleFinish();
  }, [completed.size, totalSeries, isRunning]);

  async function handleFinish() {
    if (isFinishing || !(await askFinishConfirmation())) return;
    setIsRunning(false);
    setIsFinishing(true);
    const series = Array.from(completed).map((k) => {
      const [exerciseId, setIndex] = k.split(":");
      return { exerciseId: exerciseId ?? "", setIndex: Number(setIndex) };
    });
    const res = await finishMissionAction(memberMissionId, elapsed, series);
    if (res.success) {
      localStorage.removeItem(`mission-runner-${memberMissionId}`);
      notifyFinishResult(res, missionName);
      router.refresh();
      onClose();
    } else {
      toastError("Error al guardar");
      setIsFinishing(false);
    }
  }

  function toggleSeries(exerciseId: string, setIndex: number) {
    setCompleted((prev) => {
      const next = new Set(prev);
      const key = `${exerciseId}:${setIndex}`;
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  if (countdown !== null) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
        <div className="text-white text-9xl font-black animate-ping">{countdown}</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-0 md:p-4">
      <div className="bg-white w-full h-full md:h-auto md:max-h-[95vh] md:max-w-2xl md:rounded-3xl flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Misión en curso</p>
            <h2 className="text-lg font-black text-slate-900">{missionName}</h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <RunnerTimer elapsed={elapsed} totalExpected={totalExpected} isOvertime={isOvertime} />

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {exercises.map((ex) => (
            <ExerciseCard key={ex.id} ex={ex} completed={completed} onToggle={toggleSeries} />
          ))}
        </div>

        <RunnerFooter
          completedCount={completed.size}
          totalSeries={totalSeries}
          isOvertime={isOvertime}
          isFinishing={isFinishing}
          onFinish={handleFinish}
        />
      </div>
    </div>
  );
}
