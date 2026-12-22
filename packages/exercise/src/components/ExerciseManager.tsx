"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { ExerciseData } from "../types";
import ExercisePicker from "./ExercisePicker";
import ExerciseForm, { mapExerciseError } from "./ExerciseForm";
import {
  deleteCustomExerciseAction,
  getExerciseMissionUsageCountAction,
  restoreCustomExerciseAction,
} from "../actions/exercise-actions";
import Swal from "sweetalert2";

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
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<ExerciseData | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function handleEdit(ex: ExerciseData) {
    setEditing(ex);
  }

  async function handleDelete(ex: ExerciseData) {
    const usage = await getExerciseMissionUsageCountAction(ex.id);
    const usageCount = usage.success ? usage.count : 0;
    const warningText =
      usageCount > 0
        ? `"${ex.name}" se utiliza en ${usageCount} misión(es). Se archivará de la biblioteca y las misiones existentes conservarán su nombre.`
        : `"${ex.name}" se archivará de la biblioteca.`;

    const res = await Swal.fire({
      title: "¿Eliminar ejercicio?",
      text: warningText,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ef4444",
    });
    if (!res.isConfirmed) return;

    startTransition(async () => {
      const result = await deleteCustomExerciseAction(ex.id);
      if (result.success) {
        router.refresh();
        void Swal.fire({
          toast: true,
          position: "bottom-end",
          title: "Ejercicio eliminado",
          icon: "success",
          timer: 5000,
          timerProgressBar: true,
          showConfirmButton: true,
          confirmButtonText: "Deshacer",
          confirmButtonColor: "#0f172a",
        }).then(async (undo) => {
          if (!undo.isConfirmed) return;
          const restored = await restoreCustomExerciseAction(ex.id);
          if (restored.success) {
            void Swal.fire({
              title: "Ejercicio restaurado",
              icon: "success",
              timer: 1500,
              showConfirmButton: false,
            });
            router.refresh();
          } else {
            void Swal.fire({
              title: "No se pudo restaurar",
              text: mapExerciseError(restored.error),
              icon: "error",
            });
          }
        });
      } else {
        void Swal.fire({
          title: "Error al eliminar",
          text: mapExerciseError(result.error),
          icon: "error",
        });
      }
    });
  }

  const showForm = isCreating || Boolean(editing);

  return (
    <div className="space-y-6">
      <ManagerHeader
        canCreate={canCreate}
        isCreating={showForm}
        setIsCreating={setIsCreating}
      />

      {showForm && (
        <ExerciseForm
          initialData={editing}
          onClose={() => {
            setIsCreating(false);
            setEditing(null);
          }}
        />
      )}

      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <ExercisePicker
          exercises={exercises}
          selectedExerciseId={selectedId}
          onSelect={(ex) => setSelectedId(ex.id)}
          onEdit={canCreate ? handleEdit : undefined}
          onDelete={canCreate ? handleDelete : undefined}
        />
      </section>
    </div>
  );
}
