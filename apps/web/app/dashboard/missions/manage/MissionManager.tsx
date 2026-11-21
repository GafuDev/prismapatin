"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Edit2, Trash2 } from "lucide-react";
import {
  deleteMissionAction,
  toggleMissionAction,
} from "../../../actions/mission-manage-actions";
import type { MissionType } from "../../../actions/mission-manage-actions";
import { confirmDanger, toastSuccess, toastError } from "../../../../lib/confirm";
import StatusBadge from "../../../../components/ui/StatusBadge";

interface MissionItem {
  id: string;
  name: string;
  description: string;
  type: MissionType;
  xpReward: number;
  isActive: boolean;
  category?: "TRAINING" | "TECHNIQUE" | "OTHER";
  durationMinutes?: number | null;
  exercises?: { id: string }[];
}

const CATEGORY_LABELS: Record<string, string> = {
  TRAINING: "Entrenamiento",
  TECHNIQUE: "Técnica",
  OTHER: "Otra",
};

const CATEGORY_TABS = [
  { key: "ALL", label: "Todas" },
  { key: "TRAINING", label: "Entrenamiento" },
  { key: "TECHNIQUE", label: "Técnica" },
  { key: "OTHER", label: "Otras" },
] as const;

interface MissionCardProps {
  m: MissionItem;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function MissionCard({ m, onToggle, onDelete }: MissionCardProps) {
  const hasExercises = (m.exercises && m.exercises.length > 0) || Boolean(m.durationMinutes);
  const catLabel = CATEGORY_LABELS[m.category ?? "OTHER"] ?? "Otra";

  return (
    <div
      className={`p-5 rounded-3xl border bg-white shadow-xs flex flex-col justify-between transition-all ${
        m.isActive ? "border-slate-100" : "border-slate-100 opacity-60"
      }`}
    >
      <div className="space-y-2">
        <div className="flex justify-between items-start gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600">
              {m.type}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-600">
              {catLabel}
            </span>
            {hasExercises ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pink-50 text-[var(--brand-primary)]">
                ⏱ {m.durationMinutes ?? "~"} min · {m.exercises?.length ?? 0} ejercicios
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500">
                Simple
              </span>
            )}
          </div>
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-50 shrink-0"
            style={{ color: "var(--brand-primary)" }}
          >
            +{m.xpReward} XP
          </span>
        </div>
        <h3 className="text-sm font-bold text-slate-800">{m.name}</h3>
        <p className="text-xs text-slate-500 leading-relaxed">{m.description}</p>
      </div>

      <div className="flex justify-between items-center pt-4 mt-3 border-t border-slate-100">
        <StatusBadge active={m.isActive} onClick={() => onToggle(m.id)} size="sm" />
        <div className="flex items-center gap-1">
          <Link
            href={`/dashboard/training/missions/${m.id}`}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-50 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            title="Configurar y editar ejercicios"
          >
            <Edit2 className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(m.id)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MissionManager({ initialMissions }: { initialMissions: MissionItem[] }) {
  const router = useRouter();
  const [missions, setMissions] = useState(initialMissions);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  useEffect(() => {
    setMissions(initialMissions);
  }, [initialMissions]);

  const filteredMissions = activeCategory === "ALL"
    ? missions
    : missions.filter((m) => (m.category ?? "OTHER") === activeCategory);

  const handleToggle = async (id: string) => {
    try {
      const res = await toggleMissionAction(id);
      if (res.success && res.data) {
        setMissions((prev) => prev.map((m) => (m.id === id ? { ...m, isActive: res.data!.isActive } : m)));
        router.refresh();
        void toastSuccess("Estado de misión actualizado");
      }
    } catch {
      void toastError("Error al alternar estado");
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar misión?",
      text: "Esta acción no se puede deshacer.",
      confirmButtonText: "Sí, eliminar",
    });
    if (!ok) return;

    try {
      const res = await deleteMissionAction(id);
      if (res.success) {
        setMissions((prev) => prev.filter((m) => m.id !== id));
        router.refresh();
        void toastSuccess("Misión eliminada");
      }
    } catch {
      void toastError("Error al eliminar misión");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">Gestión de Misiones</h2>
          <p className="text-xs text-slate-500">Crea y administra misiones y ejercicios para las deportistas</p>
        </div>
        <Link
          href="/dashboard/training/missions/new"
          className="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Plus className="w-4 h-4" />
          Nueva Misión
        </Link>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMissions.map((m) => (
          <MissionCard
            key={m.id}
            m={m}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
