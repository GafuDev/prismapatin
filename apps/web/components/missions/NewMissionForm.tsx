"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sparkles, Plus, Loader2 } from "lucide-react";
import type { ExerciseItem } from "@repo/exercise/components";
import {
  createMissionAction,
  updateMissionAction,
  createMissionFromTemplateAction,
} from "../../app/actions/mission-manage-actions";
import type { MissionType } from "../../app/actions/mission-manage-actions";
import { MISSION_TEMPLATES } from "../../lib/mission-templates";
import { toastError, confirmAction } from "../../lib/confirm";

interface NewMissionFormProps {
  availableExercises: ExerciseItem[];
}

export default function NewMissionForm({ availableExercises }: NewMissionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<MissionType>("DAILY");
  const [xpReward, setXpReward] = useState(20);
  const [category, setCategory] = useState<"TRAINING" | "TECHNIQUE" | "OTHER">("TRAINING");
  const [requiresProof, setRequiresProof] = useState(false);

  async function promptOverwrite(existingId: string) {
    const ok = await confirmAction({
      title: "¿Sobrescribir misión?",
      text: `Ya existe una misión con el nombre "${name.trim()}". ¿Deseas actualizarla con estos datos?`,
      confirmButtonText: "Sí, sobrescribir",
      cancelButtonText: "Cancelar",
    });
    if (!ok) return;
    const upd = await updateMissionAction(existingId, {
      name: name.trim(),
      description: description.trim(),
      type,
      xpReward,
      category,
      requiresProof,
    });
    if (upd.success && upd.data) {
      router.push(`/dashboard/training/missions/${upd.data.id}`);
      router.refresh();
    } else {
      void toastError(upd.error ?? "Error al sobrescribir");
    }
  }

  function handleCreateCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    startTransition(async () => {
      const res = await createMissionAction({
        name: name.trim(),
        description: description.trim(),
        type,
        xpReward,
        category,
        requiresProof,
        isActive: false,
      });
      if (res.success && res.data) {
        router.push(`/dashboard/training/missions/${res.data.id}`);
        router.refresh();
      } else if (res.error === "DUPLICATE_NAME" && (res as { existingId?: string }).existingId) {
        await promptOverwrite((res as { existingId: string }).existingId);
      } else {
        void toastError(res.error ?? "Error al crear misión");
      }
    });
  }

  function handleCreateTemplate(templateKey: string) {
    startTransition(async () => {
      const res = await createMissionFromTemplateAction(templateKey);
      if (res.success && res.missionId) {
        router.push(`/dashboard/training/missions/${res.missionId}`);
        router.refresh();
      } else {
        void toastError(res.error ?? "Error al crear template");
      }
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/training/missions" className="p-2 rounded-xl hover:bg-slate-100">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900">Nueva Misión</h1>
          <p className="text-xs text-slate-500">
            Crea una misión desde una plantilla o desde cero ({availableExercises.length} ejercicios disponibles).
          </p>
        </div>
      </div>

      {/* Sección Templates */}
      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--brand-primary)]" />
          <h2 className="text-base font-black text-slate-900">Empezar con una plantilla</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MISSION_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.key}
              type="button"
              disabled={isPending}
              onClick={() => handleCreateTemplate(tmpl.key)}
              className="text-left p-4 rounded-2xl border border-slate-100 hover:border-pink-200 hover:bg-pink-50/20 transition cursor-pointer flex flex-col justify-between group disabled:opacity-50"
            >
              <div>
                <span className="text-2xl mb-1 block">{tmpl.icon}</span>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-[var(--brand-primary)]">
                  {tmpl.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{tmpl.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-50 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span>⏱ {tmpl.durationMinutes} min</span>
                <span className="text-[var(--brand-primary)]">+{tmpl.xpReward} XP</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Formulario Custom */}
      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-black text-slate-900">Crear misión personalizada</h2>
        <form onSubmit={handleCreateCustom} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Rutina de saltos en seco"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as "TRAINING" | "TECHNIQUE" | "OTHER")}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                <option value="TRAINING">Entrenamiento</option>
                <option value="TECHNIQUE">Técnica</option>
                <option value="OTHER">Otras</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Tipo de Misión</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MissionType)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              >
                <option value="DAILY">Diaria</option>
                <option value="WEEKLY">Semanal</option>
                <option value="SPECIAL">Especial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Descripción / Instrucciones</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe el objetivo y pautas del entrenamiento..."
              rows={2}
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="w-48">
              <label className="text-xs font-bold text-slate-600 block mb-1">Recompensa (XP)</label>
              <input
                type="number"
                min={1}
                max={500}
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={requiresProof}
                onChange={(e) => setRequiresProof(e.target.checked)}
                className="w-4 h-4 rounded text-pink-600 focus:ring-pink-500 border-slate-300"
              />
              <span className="text-xs font-bold text-slate-700">Requiere foto de evidencia</span>
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white disabled:opacity-50 cursor-pointer shadow-xs"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Crear y configurar ejercicios
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
