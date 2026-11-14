"use client";

import * as React from "react";
import { useState } from "react";
import { Plus, Edit2, Trash2, X } from "lucide-react";
import {
  createMissionAction,
  updateMissionAction,
  deleteMissionAction,
  toggleMissionAction,
  type MissionType
} from "../../../actions/mission-manage-actions";
import { confirmDanger, toastSuccess, toastError, showPlanLimitReached } from "../../../../lib/confirm";
import StatusBadge from "../../../../components/ui/StatusBadge";

interface MissionItem {
  id: string;
  name: string;
  description: string;
  type: MissionType;
  xpReward: number;
  isActive: boolean;
}

export default function MissionManager({ initialMissions }: { initialMissions: MissionItem[] }) {
  const [missions, setMissions] = useState(initialMissions);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<MissionType>("DAILY");
  const [xpReward, setXpReward] = useState(50);
  const [isPending, setIsPending] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setType("DAILY");
    setXpReward(50);
    setIsOpen(true);
  };

  const openEdit = (m: MissionItem) => {
    setEditingId(m.id);
    setName(m.name);
    setDescription(m.description);
    setType(m.type);
    setXpReward(m.xpReward);
    setIsOpen(true);
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await toggleMissionAction(id);
      if (res.success && res.data) {
        setMissions((prev) => prev.map((m) => (m.id === id ? { ...m, isActive: res.data!.isActive } : m)));
        await toastSuccess("Estado de misión actualizado");
      }
    } catch {
      await toastError("Error al alternar estado");
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar misión?",
      text: "Esta acción no se puede deshacer.",
      confirmButtonText: "Sí, eliminar"
    });
    if (!ok) return;

    try {
      const res = await deleteMissionAction(id);
      if (res.success) {
        setMissions((prev) => prev.filter((m) => m.id !== id));
        await toastSuccess("Misión eliminada");
      }
    } catch {
      await toastError("Error al eliminar misión");
    }
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    const res = await updateMissionAction(editingId, { name, description, type, xpReward });
    if (res.success && res.data) {
      setMissions((prev) => prev.map((m) => (m.id === editingId ? (res.data as MissionItem) : m)));
      await toastSuccess("Misión actualizada");
      setIsOpen(false);
    } else if (res.error) {
      await toastError(res.error);
    }
  };

  const handleCreate = async () => {
    const res = await createMissionAction({ name, description, type, xpReward });
    if (res.error === "PLAN_LIMIT_REACHED") {
      await showPlanLimitReached({
        message: res.message ?? "Límite de plan alcanzado",
        used: res.used,
        limit: res.limit,
      });
      return;
    }
    if (res.success && res.data) {
      setMissions((prev) => [res.data as MissionItem, ...prev]);
      await toastSuccess("Misión creada");
      setIsOpen(false);
    } else if (res.error) {
      await toastError(res.error);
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
      await toastError("Error al procesar la misión");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900">Gestión de Misiones</h2>
          <p className="text-xs text-slate-500">Crea y administra misiones activas para las deportistas</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          <Plus className="w-4 h-4" />
          Nueva Misión
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {missions.map((m) => (
          <div
            key={m.id}
            className={`p-5 rounded-3xl border bg-white shadow-xs flex flex-col justify-between transition-all ${
              m.isActive ? "border-slate-100" : "border-slate-100 opacity-60"
            }`}
          >
            <div className="space-y-2">
              <div className="flex justify-between items-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600">
                  {m.type}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-50"
                  style={{ color: "var(--brand-primary)" }}
                >
                  +{m.xpReward} XP
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-800">{m.name}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{m.description}</p>
            </div>

            <div className="flex justify-between items-center pt-4 mt-3 border-t border-slate-100">
              <StatusBadge active={m.isActive} onClick={() => handleToggle(m.id)} size="sm" />
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEdit(m)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-50 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                  title="Editar"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? "Editar Misión" : "Crear Nueva Misión"}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Nombre de la Misión</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Salto Axel simple"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Descripción / Objetivo</label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Completar 5 repeticiones limpias..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Frecuencia / Tipo</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as MissionType)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none bg-white font-medium min-h-[44px]"
                  >
                    <option value="DAILY">Diaria</option>
                    <option value="WEEKLY">Semanal</option>
                    <option value="SPECIAL">Especial</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Recompensa XP</label>
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    step={10}
                    value={xpReward}
                    onChange={(e) => setXpReward(Number(e.target.value))}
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
