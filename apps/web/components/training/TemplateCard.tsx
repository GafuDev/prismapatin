"use client";

import * as React from "react";
import { Clock, Dumbbell, Pencil, Trash2, Play } from "lucide-react";

export interface TemplateCardItem {
  id: string;
  key: string | null;
  name: string;
  description: string | null;
  type: "DAILY" | "WEEKLY" | "SPECIAL";
  xpReward: number;
  durationMinutes: number | null;
  icon: string | null;
  category?: "TRAINING" | "TECHNIQUE" | "OTHER";
  exercisesCount: number;
  isSystem: boolean;
}

interface TemplateCardProps {
  template: TemplateCardItem;
  isPending: boolean;
  onApply: (tmpl: TemplateCardItem) => void;
  onEdit?: (tmpl: TemplateCardItem) => void;
  onDelete?: (tmpl: TemplateCardItem) => void;
}

export default function TemplateCard({
  template,
  isPending,
  onApply,
  onEdit,
  onDelete,
}: TemplateCardProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 flex flex-col justify-between transition-all hover:shadow-md">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{template.icon ?? "📋"}</span>
            <div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  template.isSystem ? "bg-purple-50 text-purple-600" : "bg-pink-50 text-pink-600"
                }`}
              >
                {template.isSystem ? "Sistema" : "Club"}
              </span>
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600">
                {template.type}
              </span>
              {template.category && (
                <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                  {template.category === "TRAINING" ? "Entrenamiento" : template.category === "TECHNIQUE" ? "Técnica" : "Otra"}
                </span>
              )}
            </div>
          </div>
          <span className="text-xs font-black text-[var(--brand-primary)]">
            +{template.xpReward} XP
          </span>
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900">{template.name}</h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {template.description || "Sin descripción"}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400 pt-1">
          <span className="flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5" />
            {template.durationMinutes ?? "~"} min
          </span>
          <span className="flex items-center gap-1 font-medium">
            <Dumbbell className="w-3.5 h-3.5" />
            {template.exercisesCount} ejercicios
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-slate-50">
        <div className="flex items-center gap-1">
          {!template.isSystem && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(template)}
              disabled={isPending}
              className="p-2 text-slate-400 hover:text-blue-600 rounded-xl hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              title="Editar plantilla"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {!template.isSystem && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(template)}
              disabled={isPending}
              className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              title="Eliminar plantilla"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={() => onApply(template)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer shadow-xs disabled:opacity-50"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Usar plantilla
        </button>
      </div>
    </div>
  );
}
