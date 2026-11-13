"use client";

import * as React from "react";
import { useState } from "react";
import { Plus, Edit2, Trash2, X, Calendar } from "lucide-react";
import {
  createSeasonAction,
  updateSeasonAction,
  deleteSeasonAction
} from "../../../actions/season-manage-actions";
import { confirmDanger, toastSuccess, toastError } from "../../../../lib/confirm";

interface SeasonItem {
  id: string;
  name: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date;
}

export default function SeasonManager({ initialSeasons }: { initialSeasons: SeasonItem[] }) {
  const [seasons, setSeasons] = useState(initialSeasons);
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

    try {
      const res = await deleteSeasonAction(id);
      if (res.success) {
        setSeasons((prev) => prev.filter((s) => s.id !== id));
        await toastSuccess("Temporada eliminada");
      }
    } catch {
      await toastError("Error al eliminar temporada");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      if (editingId) {
        const res = await updateSeasonAction(editingId, { name, description, startsAt, endsAt });
        if (res.success && res.data) {
          setSeasons((prev) => prev.map((s) => (s.id === editingId ? (res.data as SeasonItem) : s)));
          await toastSuccess("Temporada actualizada");
          setIsOpen(false);
        }
      } else {
        const res = await createSeasonAction({ name, description, startsAt, endsAt });
        if (res.success && res.data) {
          setSeasons((prev) => [res.data as SeasonItem, ...prev]);
          await toastSuccess("Temporada creada");
          setIsOpen(false);
        }
      }
    } catch {
      await toastError("Error al procesar la temporada");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-slate-900">Gestión de Temporadas</h2>
          <p className="text-xs text-slate-500">Configura los ciclos de competencia del club</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-1.5 cursor-pointer"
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
              className={`p-6 rounded-3xl border bg-white shadow-sm flex flex-col justify-between ${
                isCurrent ? "border-brand-primary/40 ring-2 ring-brand-primary/10" : "border-slate-100"
              }`}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      isCurrent ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isCurrent ? "En Curso" : "Finalizada / Futura"}
                  </span>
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
                  className="p-2 rounded-xl text-slate-400 hover:text-brand-primary hover:bg-pink-50"
                  title="Editar"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50"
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
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-pink-50 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? "Editar Temporada" : "Nueva Temporada"}
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Nombre de la Temporada</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Apertura 2026"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Descripción (opcional)</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ciclo de preparación para clasificatorio..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Fecha Inicio</label>
                  <input
                    type="date"
                    required
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Fecha Fin</label>
                  <input
                    type="date"
                    required
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-50"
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
