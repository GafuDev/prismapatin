"use client";

import * as React from "react";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { ExerciseData } from "../types";
import ExercisePicker from "./ExercisePicker";
import ExerciseForm from "./ExerciseForm";

interface ExerciseManagerProps {
  exercises: ExerciseData[];
  canCreate: boolean;
}

function ManagerHeader({
  canCreate,
  isCreating,
  setIsCreating,
}: {
  canCreate: boolean;
  isCreating: boolean;
  setIsCreating: (v: boolean) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Biblioteca de Ejercicios
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Ejercicios base y personalizados para entrenamientos y misiones del club.
        </p>
      </div>
      {canCreate && !isCreating && (
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white shrink-0 cursor-pointer shadow-xs"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Plus className="w-4 h-4" />
          Nuevo Ejercicio
        </button>
      )}
    </div>
  );
}

export default function ExerciseManager({ exercises, canCreate }: ExerciseManagerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <ManagerHeader
        canCreate={canCreate}
        isCreating={isCreating}
        setIsCreating={setIsCreating}
      />

      {isCreating && <ExerciseForm onClose={() => setIsCreating(false)} />}

      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <ExercisePicker
          exercises={exercises}
          selectedExerciseId={selectedId}
          onSelect={(ex) => setSelectedId(ex.id)}
        />
      </section>
    </div>
  );
}
