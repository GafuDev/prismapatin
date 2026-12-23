"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Clock, Flag } from "lucide-react";
import { finishMissionAction } from "../../app/actions/mission-runner-actions";
import { toastSuccess, toastError } from "../../lib/confirm";
import { celebrateLevelUp, celebrateBadge } from "../../lib/celebrate";
import MissionProofModal from "./MissionProofModal";
import RpeModal from "./RpeModal";
import { askFinishConfirmation, SeriesBtn, RunnerTimer } from "./runner-helpers";
import Timer from "../Timer";
import { computeSetTransition } from "../../lib/series-timer";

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

function ExerciseCard({
  ex,
  completed,
  activeNextSet,
  onToggle,
}: {
  ex: RunnerExercise;
  completed: Set<string>;
  activeNextSet: { exerciseId: string; setIndex: number } | null;
  onToggle: (id: string, idx: number) => void;
}) {
  const detail = ex.durationSec ? `${ex.durationSec}s` : `${ex.reps ?? 0} reps`;
  const allDone =
    ex.sets > 0 &&
    Array.from({ length: ex.sets }, (_, i) => i).every((i) =>
      completed.has(`${ex.id}:${i}`)
    );

  return (
    <div className="bg-slate-50 rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-black text-slate-800">{ex.exerciseName}</p>
        {allDone && (
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
            Ejercicio completado
          </span>
        )}
      </div>
      <p className="text-[10px] text-slate-500 mb-3">
        {ex.sets} series × {detail} · descanso {ex.restSec}s
      </p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: ex.sets }, (_, i) => (
          <SeriesBtn
            key={i}
            done={completed.has(`${ex.id}:${i}`)}
            isNext={activeNextSet?.exerciseId === ex.id && activeNextSet.setIndex === i}
            idx={i}
            onToggle={() => onToggle(ex.id, i)}
          />
        ))}
      </div>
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
  res: { success: true; requiresProof: false; levelUp?: boolean; badgesAwarded?: string[] },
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
  const [proofModalMissionId, setProofModalMissionId] = useState<string | null>(null);
  const [rpeModalOpen, setRpeModalOpen] = useState(false);
  const [pendingRpe, setPendingRpe] = useState<number | null>(null);
  const [rpeDecided, setRpeDecided] = useState(false);
  const [restTimer, setRestTimer] = useState<{
    seconds: number;
    label: string;
    pendingNextSet: { exerciseId: string; setIndex: number } | null;
  } | null>(null);
  const [activeNextSet, setActiveNextSet] = useState<{
    exerciseId: string;
    setIndex: number;
  } | null>(null);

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

  async function proceedWithFinish(chosenRpe: number | null) {
    if (isFinishing || !(await askFinishConfirmation())) return;
    setIsRunning(false);
    setIsFinishing(true);
    const series = Array.from(completed).map((k) => {
      const [exerciseId, setIndex] = k.split(":");
      return { exerciseId: exerciseId ?? "", setIndex: Number(setIndex) };
    });
    const res = await finishMissionAction(memberMissionId, elapsed, series, chosenRpe);
    if (!res.success) {
      toastError("Error al guardar");
      setIsFinishing(false);
      return;
    }
    localStorage.removeItem(`mission-runner-${memberMissionId}`);
    if (res.requiresProof) {
      setProofModalMissionId(res.memberMissionId);
      setIsFinishing(false);
      return;
    }
    notifyFinishResult(res, missionName);
    router.refresh();
    onClose();
  }

  function handleFinish() {
    if (isFinishing) return;
    if (!rpeDecided) {
      setRpeModalOpen(true);
      return;
    }
    void proceedWithFinish(pendingRpe);
  }

  function handleRpeConfirm(chosenRpe: number | null) {
    setPendingRpe(chosenRpe);
    setRpeDecided(true);
    setRpeModalOpen(false);
    void proceedWithFinish(chosenRpe);
  }

  function toggleSeries(exerciseId: string, setIndex: number) {
    const result = computeSetTransition(exercises, completed, exerciseId, setIndex);
    setCompleted(result.nextCompleted);

    if (!result.markedDone) {
      setRestTimer(null);
      setActiveNextSet(null);
      return;
    }

    const exName = exercises.find((e) => e.id === exerciseId)?.exerciseName ?? "Serie";
    if (result.exerciseCompleted) {
      toastSuccess(`¡${exName} completado!`);
    }

    if (result.startRestSec && result.startRestSec > 0) {
      setActiveNextSet(null);
      setRestTimer({
        seconds: result.startRestSec,
        label: result.exerciseCompleted
          ? "Descanso para el siguiente ejercicio"
          : `Descanso · ${exName}`,
        pendingNextSet: result.nextSet,
      });
    } else {
      setRestTimer(null);
      setActiveNextSet(result.nextSet);
    }
  }

  function finishRestCountdown() {
    setActiveNextSet(restTimer?.pendingNextSet ?? null);
    setRestTimer(null);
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

        {restTimer && (
          <Timer
            seconds={restTimer.seconds}
            label={restTimer.label}
            onComplete={finishRestCountdown}
            onSkip={finishRestCountdown}
          />
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {exercises.map((ex) => (
            <ExerciseCard
              key={ex.id}
              ex={ex}
              completed={completed}
              activeNextSet={activeNextSet}
              onToggle={toggleSeries}
            />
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

      {proofModalMissionId && (
        <MissionProofModal
          memberMissionId={proofModalMissionId}
          missionName={missionName}
          onClose={() => {
            setProofModalMissionId(null);
            onClose();
          }}
          onSuccess={() => {
            setProofModalMissionId(null);
            onClose();
          }}
        />
      )}

      {rpeModalOpen && (
        <RpeModal
          onClose={() => setRpeModalOpen(false)}
          onConfirm={handleRpeConfirm}
        />
      )}
    </div>
  );
}
