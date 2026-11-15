"use client";

import * as React from "react";
import { useState, useMemo } from "react";
import { Search, Dumbbell, Clock, RotateCcw, Pencil, Trash2 } from "lucide-react";
import type { ExerciseData, MuscleGroup } from "../types";
import { MUSCLE_LABELS, EQUIPMENT_LABELS } from "../types";

export type ExerciseItem = ExerciseData;

interface ExercisePickerProps {
  exercises: ExerciseData[];
  selectedExerciseId?: string | null;
  onSelect: (exercise: ExerciseData) => void;
  compact?: boolean;
  onEdit?: (exercise: ExerciseData) => void;
  onDelete?: (exercise: ExerciseData) => void;
}

function SearchAndCategoryFilters({
  search,
  setSearch,
  category,
  setCategory,
}: {
  search: string;
  setSearch: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
}) {
  const categories = ["TODOS", "FUERZA", "CARDIO", "HIIT", "FLEXIBILIDAD", "PF"];
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar ejercicio..."
          className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition ${
              category === cat
                ? "bg-[var(--brand-primary)] text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  );
}

function ExercisePickerCard({
  exercise,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: {
  exercise: ExerciseData;
  isSelected: boolean;
  onSelect: (ex: ExerciseData) => void;
  onEdit?: (ex: ExerciseData) => void;
  onDelete?: (ex: ExerciseData) => void;
}) {
  return (
    <div
      onClick={() => onSelect(exercise)}
      className={`p-3.5 rounded-2xl border transition cursor-pointer flex flex-col gap-2 ${
        isSelected
          ? "border-[var(--brand-primary)] bg-pink-50/30 ring-2 ring-[var(--brand-primary)]/20"
          : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-xs"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-[var(--brand-primary)]">
            {exercise.category} · {MUSCLE_LABELS[exercise.muscleGroup as MuscleGroup] ?? exercise.muscleGroup}
          </span>
          <h4 className="text-sm font-bold text-slate-900">{exercise.name}</h4>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold shrink-0">
            {EQUIPMENT_LABELS[exercise.equipment] ?? exercise.equipment}
          </span>
          {exercise.tenantId && (onEdit || onDelete) && (
            <div className="flex items-center gap-0.5">
              {onEdit && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onEdit(exercise); }}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded-md hover:bg-slate-50 cursor-pointer"
                  aria-label="Editar"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onDelete(exercise); }}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-50 cursor-pointer"
                  aria-label="Eliminar"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3 text-xs text-slate-500 mt-auto pt-1 border-t border-slate-50">
        <span className="flex items-center gap-1 font-medium">
          <Dumbbell className="w-3.5 h-3.5 text-slate-400" />
          {exercise.defaultSets} series
        </span>
        {exercise.defaultReps ? (
          <span className="flex items-center gap-1 font-medium">
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            {exercise.defaultReps} reps
          </span>
        ) : (
          <span className="flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {exercise.defaultDurationSec}s
          </span>
        )}
      </div>
    </div>
  );
}

export default function ExercisePicker({
  exercises,
  selectedExerciseId,
  onSelect,
  compact = false,
  onEdit,
  onDelete,
}: ExercisePickerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("TODOS");

  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      const matchCat = category === "TODOS" || ex.category === category;
      const matchSearch =
        search === "" ||
        ex.name.toLowerCase().includes(search.toLowerCase()) ||
        Boolean(ex.description?.toLowerCase().includes(search.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [exercises, category, search]);

  return (
    <div className="space-y-4">
      <SearchAndCategoryFilters
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
      />
      <div className={`grid ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"} gap-3 max-h-95 overflow-y-auto pr-1`}>
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400 p-4 col-span-2 text-center">
            No se encontraron ejercicios con ese criterio.
          </p>
        ) : (
          filtered.map((ex) => (
            <ExercisePickerCard
              key={ex.id}
              exercise={ex}
              isSelected={selectedExerciseId === ex.id}
              onSelect={onSelect}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
