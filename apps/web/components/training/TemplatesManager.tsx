"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Sparkles } from "lucide-react";
import type { ExerciseItem } from "@repo/exercise/components";
import TemplateCard from "./TemplateCard";
import type { TemplateCardItem } from "./TemplateCard";
import TemplateFormModal from "./TemplateFormModal";
import type { SelectedTemplateExercise } from "./TemplateFormModal";
import {
  deleteCustomTemplateAction,
  applyCustomTemplateAction,
} from "../../app/actions/template-actions";
import { createMissionFromTemplateAction } from "../../app/actions/mission-manage-actions";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";
import { mapActionError } from "../../lib/error-messages";

// Extendemos el item para incluir exercises (necesario para editar)
type TemplateItemWithExercises = TemplateCardItem & {
  exercises?: SelectedTemplateExercise[];
};

interface TemplatesManagerProps {
  systemTemplates: TemplateItemWithExercises[];
  customTemplates: TemplateItemWithExercises[];
  availableExercises: ExerciseItem[];
}

const CATEGORY_TABS = [
  { key: "ALL", label: "Todas" },
  { key: "TRAINING", label: "Entrenamiento" },
  { key: "TECHNIQUE", label: "Técnica" },
  { key: "OTHER", label: "Otras" },
] as const;

export default function TemplatesManager({
  systemTemplates,
  customTemplates,
  availableExercises,
}: TemplatesManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isCreating, setIsCreating] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [editingTemplate, setEditingTemplate] = useState<{
    id: string;
    name: string;
    description: string | null;
    type: "DAILY" | "WEEKLY" | "SPECIAL";
    xpReward: number;
    durationMinutes: number | null;
    icon: string | null;
    category?: "TRAINING" | "TECHNIQUE" | "OTHER";
    exercises: SelectedTemplateExercise[];
  } | null>(null);

  const filteredSystem = activeCategory === "ALL"
    ? systemTemplates
    : systemTemplates.filter((t) => (t.category ?? "OTHER") === activeCategory);

  const filteredCustom = activeCategory === "ALL"
    ? customTemplates
    : customTemplates.filter((t) => (t.category ?? "OTHER") === activeCategory);

  function handleApply(tmpl: TemplateItemWithExercises) {
    startTransition(async () => {
      const res = tmpl.isSystem && tmpl.key
        ? await createMissionFromTemplateAction(tmpl.key)
        : await applyCustomTemplateAction(tmpl.id);

      if (res.success && res.missionId) {
        toastSuccess("Misión creada a partir de la plantilla");
        router.push(`/dashboard/training/missions/${res.missionId}`);
      } else {
        toastError(mapActionError(res.error, "Error al aplicar plantilla"));
      }
    });
  }

  async function handleDelete(tmpl: TemplateItemWithExercises) {
    const ok = await confirmDanger({
      title: "¿Eliminar plantilla?",
      text: `"${tmpl.name}" se eliminará permanentemente.`,
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await deleteCustomTemplateAction(tmpl.id);
      if (res.success) {
        toastSuccess("Plantilla eliminada");
        router.refresh();
      } else {
        toastError("Error al eliminar plantilla");
      }
    });
  }

  function handleEdit(tmpl: TemplateItemWithExercises) {
    setEditingTemplate({
      id: tmpl.id,
      name: tmpl.name,
      description: tmpl.description,
      type: tmpl.type,
      xpReward: tmpl.xpReward,
      durationMinutes: tmpl.durationMinutes,
      icon: tmpl.icon,
      category: tmpl.category,
      exercises: tmpl.exercises ?? [],
    });
  }

  const showModal = isCreating || Boolean(editingTemplate);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">Plantillas de Misión</h2>
          <p className="text-xs text-slate-500">
            Crea misiones rápidamente usando circuitos estándar o crea tus propias rutinas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 min-h-11"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Plus className="w-4 h-4" />
          Nueva Plantilla
        </button>
      </div>

      {/* Tabs de Categoría */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveCategory(tab.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeCategory === tab.key
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sección Plantillas del Sistema */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
            Plantillas Oficiales del Sistema ({filteredSystem.length})
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredSystem.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              isPending={isPending}
              onApply={handleApply}
            />
          ))}
        </div>
      </div>

      {/* Sección Plantillas del Club */}
      <div className="space-y-3 pt-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">
          Plantillas del Club ({filteredCustom.length})
        </h3>
        {filteredCustom.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <p className="text-sm font-bold text-slate-500">No hay plantillas en esta categoría</p>
            <p className="text-xs text-slate-400 mt-1">
              Crea circuitos frecuentes para reutilizarlos en tus entrenamientos semanales.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCustom.map((t) => (
              <TemplateCard
                key={t.id}
                template={t}
                isPending={isPending}
                onApply={handleApply}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <TemplateFormModal
          availableExercises={availableExercises}
          editingTemplate={editingTemplate}
          onClose={() => {
            setIsCreating(false);
            setEditingTemplate(null);
          }}
          onSuccess={() => {
            setIsCreating(false);
            setEditingTemplate(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}