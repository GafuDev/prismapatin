"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, ChevronUp, ChevronDown, Plus, Save, Clock } from "lucide-react";
import { ExercisePicker } from "@repo/exercise/components";
import type { ExerciseItem } from "@repo/exercise/components";
import {
  addExerciseToMissionAction,
  updateMissionExerciseAction,
  deleteMissionExerciseAction,
  reorderMissionExercisesAction,
  updateMissionDurationAction,
} from "../../app/actions/mission-manage-actions";
import { toastSuccess, toastError } from "../../lib/confirm";

export interface MissionExerciseRow {
  id: string;
  exerciseId: string | null;
  customName: string | null;
  exerciseName: string;
  sets: number;
  reps: number | null;
  durationSec: number | null;
  restSec: number;
  order: number;
  notes: string | null;
}

interface MissionBuilderProps {
  missionId: string;
  durationMinutes: number | null;
  initialExercises: MissionExerciseRow[];
  availableExercises: ExerciseItem[];
}

interface ItemCardProps {
  ex: MissionExerciseRow;
  index: number;
  total: number;
  isPending: boolean;
  onMove: (idx: number, dir: "up" | "down") => void;
  onRemove: (id: string) => void;
  onUpdateSets: (id: string, sets: number) => void;
  onUpdateReps: (id: string, reps: number | null) => void;
  onUpdateRest: (id: string, restSec: number) => void;
}

function ItemCard({
  ex, index, total, isPending,
  onMove, onRemove, onUpdateSets, onUpdateReps, onUpdateRest,
}: ItemCardProps) {
  return (
    <li className="bg-white rounded-2xl border border-slate-100 shadow-sm p-3">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => onMove(index, "up")}
            disabled={index === 0 || isPending}
            className="p-0.5 text-slate-300 hover:text-slate-600 disabled:opacity-30"
            aria-label="Subir"
          >
            <ChevronUp className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => onMove(index, "down")}
            disabled={index === total - 1 || isPending}
            className="p-0.5 text-slate-300 hover:text-slate-600 disabled:opacity-30"
            aria-label="Bajar"
          >
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-800 truncate">{ex.exerciseName}</p>
          <p className="text-[10px] text-slate-400">
            {ex.durationSec ? `${ex.durationSec}s` : `${ex.reps ?? 0} reps`} × {ex.sets} series
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(ex.id)}
          disabled={isPending}
          className="p-1.5 text-rose-400 hover:text-rose-600"
          aria-label="Eliminar"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label htmlFor={`mb-sets-${ex.id}`} className="text-[9px] font-bold text-slate-600 block">Series</label>
          <input
            id={`mb-sets-${ex.id}`}
            type="number"
            value={ex.sets}
            onChange={(e) => onUpdateSets(ex.id, Number(e.target.value))}
            min={1}
            max={20}
            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
          />
        </div>
        <div>
          <label htmlFor={`mb-reps-${ex.id}`} className="text-[9px] font-bold text-slate-600 block">Reps</label>
          <input
            id={`mb-reps-${ex.id}`}
            type="number"
            value={ex.reps ?? ""}
            onChange={(e) => onUpdateReps(ex.id, e.target.value === "" ? null : Number(e.target.value))}
            placeholder="—"
            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
          />
        </div>
        <div>
          <label htmlFor={`mb-rest-${ex.id}`} className="text-[9px] font-bold text-slate-600 block">Descanso (s)</label>
          <input
            id={`mb-rest-${ex.id}`}
            type="number"
            value={ex.restSec}
            onChange={(e) => onUpdateRest(ex.id, Number(e.target.value))}
            min={0}
            max={600}
            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs"
          />
        </div>
      </div>
    </li>
  );
}

export async function runWithRollback<T>(
  previous: T,
  optimistic: T,
  applyState: (val: T) => void,
  action: () => Promise<{ success: boolean; error?: string }>,
  onError: (msg: string) => void,
  errorMessage: string
): Promise<boolean> {
  applyState(optimistic);
  try {
    const result = await action();
    if (!result.success) {
      applyState(previous);
      onError(errorMessage);
      return false;
    }
    return true;
  } catch {
    applyState(previous);
    onError(errorMessage);
    return false;
  }
}

export default function MissionBuilder({
  missionId,
  durationMinutes,
  initialExercises,
  availableExercises,
}: MissionBuilderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [duration, setDuration] = useState<number | "">(durationMinutes ?? "");
  const [exercises, setExercises] = useState<MissionExerciseRow[]>(initialExercises);

  React.useEffect(() => {
    setExercises(initialExercises);
  }, [initialExercises]);

  function handleAddExercise(ex: ExerciseItem) {
    startTransition(async () => {
      const result = await addExerciseToMissionAction({
        missionId,
        exerciseId: ex.id,
        sets: ex.defaultSets,
        reps: ex.defaultReps ?? undefined,
        durationSec: ex.defaultDurationSec ?? undefined,
        restSec: ex.defaultRestSec,
      });
      if (result.success) {
        if (result.missionExerciseId) {
          setExercises((prev) => [
            ...prev,
            {
              id: result.missionExerciseId!,
              exerciseId: ex.id,
              customName: null,
              exerciseName: ex.name,
              sets: ex.defaultSets,
              reps: ex.defaultReps ?? null,
              durationSec: ex.defaultDurationSec ?? null,
              restSec: ex.defaultRestSec,
              order: prev.length,
              notes: null,
            },
          ]);
        }
        void toastSuccess(`${ex.name} agregado`);
        router.refresh();
      } else {
        void toastError("Error al agregar ejercicio");
      }
    });
  }

  function handleRemove(id: string) {
    startTransition(async () => {
      const result = await deleteMissionExerciseAction(id);
      if (result.success) {
        setExercises((prev) => prev.filter((e) => e.id !== id));
        void toastSuccess("Ejercicio eliminado");
        router.refresh();
      } else {
        void toastError("Error al eliminar");
      }
    });
  }

  function handleMove(index: number, direction: "up" | "down") {
    const previous = exercises;
    const newList = [...exercises];
    const target = direction === "up" ? index - 1 : index + 1;
    const currentItem = newList[index];
    const targetItem = newList[target];
    if (!currentItem || !targetItem) return;
    newList[index] = targetItem;
    newList[target] = currentItem;
    startTransition(async () => {
      await runWithRollback(
        previous,
        newList,
        setExercises,
        () => reorderMissionExercisesAction(missionId, newList.map((e) => e.id)),
        (msg) => void toastError(msg),
        "No se pudo reordenar el ejercicio"
      );
    });
  }

  function handleUpdateSets(id: string, sets: number) {
    const previous = exercises;
    const optimistic = exercises.map((e) => (e.id === id ? { ...e, sets } : e));
    startTransition(async () => {
      await runWithRollback(
        previous,
        optimistic,
        setExercises,
        () => updateMissionExerciseAction(id, { sets }),
        (msg) => void toastError(msg),
        "No se pudo actualizar las series"
      );
    });
  }

  function handleUpdateReps(id: string, reps: number | null) {
    const previous = exercises;
    const optimistic = exercises.map((e) =>
      e.id === id ? { ...e, reps, durationSec: reps ? null : e.durationSec } : e
    );
    startTransition(async () => {
      await runWithRollback(
        previous,
        optimistic,
        setExercises,
        () => updateMissionExerciseAction(id, { reps, durationSec: reps ? null : undefined }),
        (msg) => void toastError(msg),
        "No se pudo actualizar las repeticiones"
      );
    });
  }

  function handleUpdateRest(id: string, restSec: number) {
    const previous = exercises;
    const optimistic = exercises.map((e) => (e.id === id ? { ...e, restSec } : e));
    startTransition(async () => {
      await runWithRollback(
        previous,
        optimistic,
        setExercises,
        () => updateMissionExerciseAction(id, { restSec }),
        (msg) => void toastError(msg),
        "No se pudo actualizar el descanso"
      );
    });
  }

  function handleSaveDuration() {
    startTransition(async () => {
      const value = duration === "" ? null : Number(duration);
      const result = await updateMissionDurationAction(missionId, value);
      if (result.success) {
        void toastSuccess("Duración guardada");
        router.refresh();
      } else {
        void toastError("Duración inválida (1-180 min)");
      }
    });
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center gap-3 flex-wrap">
          <Clock className="w-5 h-5 text-[var(--brand-primary)]" />
          <label htmlFor="mission-duration-min" className="text-sm font-bold text-slate-700">Duración estimada (minutos)</label>
          <input
            id="mission-duration-min"
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value === "" ? "" : Number(e.target.value))}
            min={1}
            max={180}
            placeholder="Ej: 15"
            className="w-32 px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="button"
            onClick={handleSaveDuration}
            disabled={isPending}
            className="px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Save className="w-3.5 h-3.5 inline mr-1" />
            Guardar
          </button>
          <span className="text-xs text-slate-400">
            {exercises.length} ejercicio{exercises.length === 1 ? "" : "s"}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-500 mb-3">Añadir ejercicios</h2>
          <ExercisePicker exercises={availableExercises} onSelect={handleAddExercise} compact />
        </section>

        <section>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-500 mb-3">Ejercicios de la misión</h2>
          {exercises.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-slate-200">
              <Plus className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-500 mt-2">Sin ejercicios</p>
              <p className="text-xs text-slate-400">Elige uno del buscador para empezar.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {exercises.map((ex, index) => (
                <ItemCard
                  key={ex.id}
                  ex={ex}
                  index={index}
                  total={exercises.length}
                  isPending={isPending}
                  onMove={handleMove}
                  onRemove={handleRemove}
                  onUpdateSets={handleUpdateSets}
                  onUpdateReps={handleUpdateReps}
                  onUpdateRest={handleUpdateRest}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
