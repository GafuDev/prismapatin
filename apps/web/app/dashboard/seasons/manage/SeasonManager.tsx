"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, X, Calendar } from "lucide-react";
import {
  createSeasonAction,
  updateSeasonAction,
  deleteSeasonAction
} from "../../../actions/season-manage-actions";
import { confirmDanger, toastSuccess, toastError, showPlanLimitReached } from "../../../../lib/confirm";
import { mapActionError } from "../../../../lib/error-messages";
import StatusBadge from "../../../../components/ui/StatusBadge";

interface SeasonItem {
  id: string;
  name: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date;
}

export default function SeasonManager({ initialSeasons }: { initialSeasons: SeasonItem[] }) {
  const router = useRouter();
  const [seasons, setSeasons] = useState(initialSeasons);

  useEffect(() => {
    setSeasons(initialSeasons);
  }, [initialSeasons]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [isPending, setIsPending] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setStartsAt(new Date().toISOString().slice(0, 10));
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 3);
    setEndsAt(nextMonth.toISOString().slice(0, 10));
    setIsOpen(true);
  };

  const openEdit = (s: SeasonItem) => {
    setEditingId(s.id);
    setName(s.name);
    setDescription(s.description || "");
    setStartsAt(new Date(s.startsAt).toISOString().slice(0, 10));
    setEndsAt(new Date(s.endsAt).toISOString().slice(0, 10));
    setIsOpen(true);
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar temporada?",
      text: "Se eliminarán también las recompensas asociadas.",
      confirmButtonText: "Sí, eliminar"
    });
    if (!ok) return;

    const prevSeasons = seasons;
    setSeasons((prev) => prev.filter((s) => s.id !== id));
    try {
      const res = await deleteSeasonAction(id);
      if (res.success) {
        await toastSuccess("Temporada eliminada");
        router.refresh();
      } else {
        setSeasons(prevSeasons);
        await toastError("Error al eliminar temporada");
      }
    } catch {
      setSeasons(prevSeasons);
      await toastError("Error al eliminar temporada");
    }
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    const res = await updateSeasonAction(editingId, { name, description, startsAt, endsAt });
    if (res.success && res.data) {
      setSeasons((prev) => prev.map((s) => (s.id === editingId ? (res.data as SeasonItem) : s)));
      await toastSuccess("Temporada actualizada");
      setIsOpen(false);
      router.refresh();
    } else if (res.error) {
      await toastError(mapActionError(res.error, "Error al actualizar la temporada."));
    }
  };

  const handleCreate = async () => {
    const res = await createSeasonAction({ name, description, startsAt, endsAt });
    if (res.error === "PLAN_LIMIT_REACHED") {
      await showPlanLimitReached({
        message: res.message ?? "Límite de plan alcanzado",
        used: res.used,
        limit: res.limit,
      });
      return;
    }
    if (res.success && res.data) {
      setSeasons((prev) => [res.data as SeasonItem, ...prev]);
      await toastSuccess("Temporada creada");
      setIsOpen(false);
      router.refresh();
    } else if (res.error) {
      await toastError(mapActionError(res.error, "Error al crear la temporada."));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      if (editingId) {
        await handleUpdate();
      } else {
        await handleCreate();
      }
    } catch {
      await toastError("Error al procesar la temporada");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">Gestión de Temporadas</h2>
          <p className="text-xs text-slate-500">Configura los ciclos de competencia del club</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Plus className="w-4 h-4" />
          Nueva Temporada
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {seasons.map((s) => {
          const now = new Date();
          const isCurrent = now >= new Date(s.startsAt) && now <= new Date(s.endsAt);
          return (
            <div
              key={s.id}
              className={`p-6 rounded-3xl border bg-white shadow-xs flex flex-col justify-between ${
                isCurrent ? "border-slate-200 ring-2 ring-slate-100" : "border-slate-100"
              }`}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                  <StatusBadge
                    active={isCurrent}
                    activeLabel="En Curso"
                    inactiveLabel="Cerrada"
                    size="sm"
                  />
                </div>
                {s.description && <p className="text-xs text-slate-500">{s.description}</p>}
                <div className="text-xs text-slate-400 flex items-center gap-2 pt-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {new Date(s.startsAt).toLocaleDateString()} — {new Date(s.endsAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-1 pt-4 mt-3 border-t border-slate-100">
                <button
                  onClick={() => openEdit(s)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-50 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                  title="Editar"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? "Editar Temporada" : "Nueva Temporada"}
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar modal"
                className="text-slate-600 hover:text-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="season-name" className="text-xs font-bold text-slate-700">Nombre de la Temporada</label>
                <input
                  id="season-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Apertura 2026"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="season-description" className="text-xs font-bold text-slate-700">Descripción (opcional)</label>
                <textarea
                  id="season-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ciclo de preparación para clasificatorio..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="season-starts" className="text-xs font-bold text-slate-700">Fecha Inicio</label>
                  <input
                    id="season-starts"
                    type="date"
                    required
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="season-ends" className="text-xs font-bold text-slate-700">Fecha Fin</label>
                  <input
                    id="season-ends"
                    type="date"
                    required
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 min-h-[44px]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-50 min-h-[44px]"
                  style={{ backgroundColor: "var(--brand-primary)" }}
                >
                  {isPending ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
