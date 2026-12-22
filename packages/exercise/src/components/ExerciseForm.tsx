"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, X } from "lucide-react";
import { createCustomExerciseAction, updateCustomExerciseAction } from "../actions/exercise-actions";
import type { ExerciseData } from "../types";
import Swal from "sweetalert2";

interface ExerciseFormProps {
  onClose: () => void;
  initialData?: ExerciseData | null;
}

interface FormFields {
  name: string;
  category: "FUERZA" | "CARDIO" | "HIIT" | "FLEXIBILIDAD" | "PF";
  muscleGroup: "UPPER_BODY" | "LOWER_BODY" | "CORE" | "FULL_BODY" | "CARDIO" | "FLEXIBILITY";
  equipment: "NONE" | "ELASTIC_BAND" | "KETTLEBELL" | "DUMBBELL" | "MAT" | "CHAIR";
  isDuration: boolean;
  sets: number;
  reps: number;
  durationSec: number;
  restSec: number;
  description: string;
}

function buildPayload(f: FormFields) {
  return {
    name: f.name.trim(),
    category: f.category,
    muscleGroup: f.muscleGroup,
    equipment: f.equipment,
    defaultSets: f.sets,
    defaultReps: f.isDuration ? undefined : f.reps,
    defaultDurationSec: f.isDuration ? f.durationSec : undefined,
    defaultRestSec: f.restSec,
    description: f.description.trim() || undefined,
  };
}

export function mapExerciseError(code?: string): string {
  switch (code) {
    case "DUPLICATE_NAME":
      return "Ya existe un ejercicio con ese nombre en la biblioteca.";
    case "BAD_REQUEST":
      return "Los datos del ejercicio no son válidos. Revisa los campos e inténtalo de nuevo.";
    case "FORBIDDEN":
      return "No tienes permisos para gestionar ejercicios.";
    case "NOT_FOUND":
      return "El ejercicio no se encontró o ya fue archivado.";
    case "UNAUTHORIZED":
      return "Tu sesión expiró. Inicia sesión nuevamente.";
    default:
      return "Ocurrió un error inesperado. Inténtalo de nuevo.";
  }
}

async function notifyAndClose(
  res: { success: boolean; error?: string },
  isEdit: boolean,
  onClose: () => void,
  refresh: () => void
) {
  if (res.success) {
    const msg = isEdit ? "Ejercicio actualizado" : "Ejercicio creado";
    void Swal.fire({ title: msg, icon: "success", timer: 1500, showConfirmButton: false });
    onClose();
    refresh();
  } else {
    void Swal.fire({ title: "Error al guardar", text: mapExerciseError(res.error), icon: "error" });
  }
}

export default function ExerciseForm({ onClose, initialData }: ExerciseFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(initialData?.name ?? "");
  const [category, setCategory] = useState<FormFields["category"]>(
    (initialData?.category as FormFields["category"]) ?? "FUERZA"
  );
  const [muscleGroup, setMuscleGroup] = useState<FormFields["muscleGroup"]>(
    (initialData?.muscleGroup as FormFields["muscleGroup"]) ?? "LOWER_BODY"
  );
  const [equipment, setEquipment] = useState<FormFields["equipment"]>(
    (initialData?.equipment as FormFields["equipment"]) ?? "NONE"
  );
  const [isDuration, setIsDuration] = useState(Boolean(initialData?.defaultDurationSec));
  const [sets, setSets] = useState(initialData?.defaultSets ?? 3);
  const [reps, setReps] = useState(initialData?.defaultReps ?? 12);
  const [durationSec, setDurationSec] = useState(initialData?.defaultDurationSec ?? 30);
  const [restSec, setRestSec] = useState(initialData?.defaultRestSec ?? 60);
  const [description, setDescription] = useState(initialData?.description ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    const payload = buildPayload({
      name, category, muscleGroup, equipment, isDuration,
      sets, reps, durationSec, restSec, description,
    });
    startTransition(async () => {
      const res = initialData
        ? await updateCustomExerciseAction(initialData.id, payload)
        : await createCustomExerciseAction(payload);
      await notifyAndClose(res, Boolean(initialData), onClose, () => router.refresh());
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-black text-slate-900">
          {initialData ? "Editar Ejercicio" : "Crear Ejercicio Personalizado"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar formulario"
          className="p-1 rounded-lg text-slate-600 hover:text-slate-800 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="exercise-name" className="text-xs font-bold text-slate-700 block mb-1">Nombre</label>
          <input
            id="exercise-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Salto con sentadilla"
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            required
          />
        </div>
        <div>
          <label htmlFor="exercise-category" className="text-xs font-bold text-slate-700 block mb-1">Categoría</label>
          <select
            id="exercise-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof category)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="FUERZA">Fuerza</option>
            <option value="CARDIO">Cardio</option>
            <option value="HIIT">HIIT</option>
            <option value="FLEXIBILIDAD">Flexibilidad</option>
            <option value="PF">Preparación Física (PF)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="exercise-muscle" className="text-xs font-bold text-slate-700 block mb-1">Grupo Muscular</label>
          <select
            id="exercise-muscle"
            value={muscleGroup}
            onChange={(e) => setMuscleGroup(e.target.value as typeof muscleGroup)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="LOWER_BODY">Tren inferior</option>
            <option value="UPPER_BODY">Tren superior</option>
            <option value="CORE">Core</option>
            <option value="FULL_BODY">Cuerpo completo</option>
            <option value="CARDIO">Cardio</option>
            <option value="FLEXIBILITY">Flexibilidad</option>
          </select>
        </div>
        <div>
          <label htmlFor="exercise-equipment" className="text-xs font-bold text-slate-700 block mb-1">Equipamiento</label>
          <select
            id="exercise-equipment"
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as typeof equipment)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            <option value="NONE">Sin equipo</option>
            <option value="ELASTIC_BAND">Banda elástica</option>
            <option value="KETTLEBELL">Kettlebell</option>
            <option value="DUMBBELL">Mancuerna</option>
            <option value="MAT">Mat / colchoneta</option>
            <option value="CHAIR">Silla</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-4 py-1" role="group" aria-labelledby="exercise-measure-label">
        <span id="exercise-measure-label" className="text-xs font-bold text-slate-700">Tipo de medida:</span>
        <button
          type="button"
          aria-pressed={!isDuration}
          onClick={() => setIsDuration(false)}
          className={`px-3 py-1 rounded-lg text-xs font-bold ${!isDuration ? "bg-[var(--brand-primary)] text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Repeticiones
        </button>
        <button
          type="button"
          aria-pressed={isDuration}
          onClick={() => setIsDuration(true)}
          className={`px-3 py-1 rounded-lg text-xs font-bold ${isDuration ? "bg-[var(--brand-primary)] text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Tiempo / Segundos
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor="exercise-sets" className="text-xs font-bold text-slate-700 block mb-1">Series</label>
          <input
            id="exercise-sets"
            type="number"
            min={1}
            max={20}
            value={sets}
            onChange={(e) => setSets(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label htmlFor="exercise-amount" className="text-xs font-bold text-slate-700 block mb-1">
            {isDuration ? "Segundos" : "Reps"}
          </label>
          <input
            id="exercise-amount"
            type="number"
            min={1}
            value={isDuration ? durationSec : reps}
            onChange={(e) => (isDuration ? setDurationSec(Number(e.target.value)) : setReps(Number(e.target.value)))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label htmlFor="exercise-rest" className="text-xs font-bold text-slate-700 block mb-1">Descanso (s)</label>
          <input
            id="exercise-rest"
            type="number"
            min={0}
            max={600}
            value={restSec}
            onChange={(e) => setRestSec(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
      </div>

<div>
  <label htmlFor="exercise-description" className="text-xs font-bold text-slate-700 block mb-1">
    Descripción técnica (opcional)
  </label>
  <textarea
    id="exercise-description"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    maxLength={300}
    rows={3}
    placeholder="Ej: Pies al ancho de hombros, bajar hasta 90°, subir controlado"
    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm resize-none"
  />
  <p className="text-[10px] text-slate-600 mt-1">{description.length}/300</p>
</div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 rounded-xl">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white rounded-xl disabled:opacity-50"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Save className="w-4 h-4" />
          {isPending ? "Guardando…" : initialData ? "Actualizar Ejercicio" : "Guardar Ejercicio"}
        </button>
      </div>
    </form>
  );
}
