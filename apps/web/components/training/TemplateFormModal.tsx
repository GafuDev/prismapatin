"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { X, Trash2 } from "lucide-react";
import { ExercisePicker } from "@repo/exercise/components";
import type { ExerciseItem } from "@repo/exercise/components";
import {
  createCustomTemplateAction,
  updateCustomTemplateAction,
} from "../../app/actions/template-actions";
import { toastSuccess, toastError, confirmAction } from "../../lib/confirm";
import { mapActionError } from "../../lib/error-messages";

export interface SelectedTemplateExercise {
  exerciseId?: string;
  name: string;
  sets: number;
  reps?: number;
  durationSec?: number;
  restSec: number;
  notes?: string;
}

interface TemplateFormModalProps {
  onClose: () => void;
  onSuccess: () => void;
  availableExercises: ExerciseItem[];
  editingTemplate?: {
    id: string;
    name: string;
    description: string | null;
    type: "DAILY" | "WEEKLY" | "SPECIAL";
    xpReward: number;
    durationMinutes: number | null;
    icon: string | null;
    category?: "TRAINING" | "TECHNIQUE" | "OTHER";
    exercises: SelectedTemplateExercise[];
  } | null;
}

function buildTemplatePayload(
  name: string,
  description: string,
  type: "DAILY" | "WEEKLY" | "SPECIAL",
  xpReward: number,
  durationMinutes: number,
  icon: string,
  category: "TRAINING" | "TECHNIQUE" | "OTHER",
  exercises: SelectedTemplateExercise[]
) {
  return {
    name: name.trim(),
    description: description.trim() || undefined,
    type,
    xpReward,
    durationMinutes,
    icon,
    category,
    exercises: exercises.map((ex) => ({
      exerciseId: ex.exerciseId,
      customName: ex.exerciseId ? undefined : ex.name,
      sets: ex.sets,
      reps: ex.reps,
      durationSec: ex.durationSec,
      restSec: ex.restSec,
      notes: ex.notes,
    })),
  };
}

export default function TemplateFormModal({
  onClose,
  onSuccess,
  availableExercises,
  editingTemplate,
}: TemplateFormModalProps) {
  const isEdit = Boolean(editingTemplate);
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(editingTemplate?.name ?? "");
  const [description, setDescription] = useState(editingTemplate?.description ?? "");
  const [type, setType] = useState<"DAILY" | "WEEKLY" | "SPECIAL">(editingTemplate?.type ?? "DAILY");
  const [xpReward, setXpReward] = useState(editingTemplate?.xpReward ?? 25);
  const [durationMinutes, setDurationMinutes] = useState(editingTemplate?.durationMinutes ?? 15);
  const [icon, setIcon] = useState(editingTemplate?.icon ?? "⭐");
  const [category, setCategory] = useState<"TRAINING" | "TECHNIQUE" | "OTHER">(
    editingTemplate?.category ?? "TRAINING"
  );
  const [exercises, setExercises] = useState<SelectedTemplateExercise[]>(
    editingTemplate?.exercises ?? []
  );

  function handleAddExercise(ex: ExerciseItem) {
    setExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        name: ex.name,
        sets: ex.defaultSets,
        reps: ex.defaultReps ?? undefined,
        durationSec: ex.defaultDurationSec ?? undefined,
        restSec: ex.defaultRestSec,
      },
    ]);
  }

  function handleRemoveExercise(index: number) {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  }

  async function promptOverwrite(existingId: string, payload: ReturnType<typeof buildTemplatePayload>) {
    const ok = await confirmAction({
      title: "¿Sobrescribir plantilla?",
      text: `Ya existe una plantilla llamada "${name.trim()}". ¿Deseas actualizarla con estos datos?`,
      confirmButtonText: "Sí, sobrescribir",
      cancelButtonText: "Cancelar",
    });
    if (!ok) return;
    const upd = await updateCustomTemplateAction(existingId, payload);
    if (upd.success) {
      toastSuccess("Plantilla actualizada");
      onSuccess();
    } else {
      toastError(upd.error ?? "Error al sobrescribir");
    }
  }

  function handleSave() {
    if (name.trim().length < 3) return void toastError("El nombre debe tener al menos 3 caracteres");
    if (exercises.length === 0) return void toastError("Debes añadir al menos 1 ejercicio");

    const payload = buildTemplatePayload(
      name, description, type, xpReward, durationMinutes, icon, category, exercises
    );

    startTransition(async () => {
      if (editingTemplate) {
        const res = await updateCustomTemplateAction(editingTemplate.id, payload);
        return res.success ? (toastSuccess("Plantilla actualizada"), onSuccess()) : toastError(res.error ?? "Error");
      }
      const res = await createCustomTemplateAction(payload);
      if (res.success) return (toastSuccess("Plantilla creada"), onSuccess());
      if (res.error === "DUPLICATE_NAME" && (res as { existingId?: string }).existingId) {
        return promptOverwrite((res as { existingId: string }).existingId, payload);
      }
      toastError(mapActionError(res.error, "Error al guardar"));
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-3xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col">
        {/* Header FIJO */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-black text-slate-900">
            {isEdit ? "Editar plantilla" : "Nueva plantilla"}
          </h2>
          <button type="button" onClick={onClose} className="p-1 text-slate-500 hover:text-slate-700" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido SCROLL */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label htmlFor="tpl-name" className="text-xs font-bold text-slate-600 block mb-1">Nombre</label>
            <input
              id="tpl-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="Ej: HIIT rápido mañanero"
              className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label htmlFor="tpl-description" className="text-xs font-bold text-slate-600 block mb-1">Descripción (opcional)</label>
            <textarea
              id="tpl-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="Breve descripción del circuito"
              className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="tpl-category" className="text-xs font-bold text-slate-600 block mb-1">Categoría</label>
              <select
                id="tpl-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as "TRAINING" | "TECHNIQUE" | "OTHER")}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
              >
                <option value="TRAINING">Entrenamiento</option>
                <option value="TECHNIQUE">Técnica</option>
                <option value="OTHER">Otras</option>
              </select>
            </div>
            <div>
              <label htmlFor="tpl-type" className="text-xs font-bold text-slate-600 block mb-1">Tipo</label>
              <select
                id="tpl-type"
                value={type}
                onChange={(e) => setType(e.target.value as "DAILY" | "WEEKLY" | "SPECIAL")}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
              >
                <option value="DAILY">Diaria</option>
                <option value="WEEKLY">Semanal</option>
                <option value="SPECIAL">Especial</option>
              </select>
            </div>
            <div>
              <label htmlFor="tpl-xp" className="text-xs font-bold text-slate-600 block mb-1">XP</label>
              <input
                id="tpl-xp"
                type="number"
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
                min={1}
                max={500}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tpl-duration" className="text-xs font-bold text-slate-600 block mb-1">Duración (min)</label>
              <input
                id="tpl-duration"
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                min={1}
                max={180}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="tpl-icon" className="text-xs font-bold text-slate-600 block mb-1">Icono</label>
              <input
                id="tpl-icon"
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                maxLength={4}
                placeholder="⭐"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-center"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-2">
              Añadir ejercicios
            </label>
            <ExercisePicker
              exercises={availableExercises}
              onSelect={handleAddExercise}
              compact
            />
          </div>

          {exercises.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Ejercicios añadidos ({exercises.length})
              </p>
              <ul className="space-y-1.5">
                {exercises.map((ex, i) => (
                  <li key={`${ex.exerciseId ?? ex.name}-${i}`} className="bg-slate-50 rounded-xl p-2.5 flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{ex.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {ex.sets} series × {ex.reps ? `${ex.reps} reps` : `${ex.durationSec}s`} · {ex.restSec}s descanso
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveExercise(i)}
                      className="p-1 text-rose-400 hover:text-rose-600 shrink-0"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer FIJO */}
        <div className="p-5 border-t border-slate-100 flex gap-2 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={isPending || exercises.length === 0}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            {isPending ? "Guardando…" : isEdit ? "Guardar" : "Crear"}
          </button>
        </div>
      </div>
    </div>
  );
}