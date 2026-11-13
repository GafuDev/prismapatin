"use client";

import * as React from "react";
import { useState } from "react";
import { Plus, Edit2, Trash2, Power, ExternalLink, X } from "lucide-react";
import {
  createLinkAction,
  updateLinkAction,
  deleteLinkAction,
  toggleLinkAction,
  type LinkCategory
} from "../../actions/link-actions";
import { confirmDanger, toastSuccess, toastError } from "../../../lib/confirm";

interface ExternalLinkItem {
  id: string;
  name: string;
  url: string;
  description: string | null;
  category: string;
  icon: string | null;
  isActive: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  PF: "Preparación Física",
  PATIN: "Patinaje",
  OTRO: "Otros Recursos"
};

export default function LinksManager({
  initialLinks,
  canManage
}: {
  initialLinks: ExternalLinkItem[];
  canManage: boolean;
}) {
  const [links, setLinks] = useState(initialLinks);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<LinkCategory>("PATIN");
  const [isPending, setIsPending] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setUrl("");
    setDescription("");
    setCategory("PATIN");
    setIsOpen(true);
  };

  const openEdit = (item: ExternalLinkItem) => {
    setEditingId(item.id);
    setName(item.name);
    setUrl(item.url);
    setDescription(item.description || "");
    setCategory(item.category as LinkCategory);
    setIsOpen(true);
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await toggleLinkAction(id);
      if (res.success && res.data) {
        setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, isActive: res.data!.isActive } : l)));
        await toastSuccess("Estado del enlace actualizado");
      }
    } catch {
      await toastError("Error al alternar enlace");
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar enlace?",
      text: "Esta acción no se puede deshacer.",
      confirmButtonText: "Sí, eliminar"
    });
    if (!ok) return;

    try {
      const res = await deleteLinkAction(id);
      if (res.success) {
        setLinks((prev) => prev.filter((l) => l.id !== id));
        await toastSuccess("Enlace eliminado");
      }
    } catch {
      await toastError("Error al eliminar enlace");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      if (editingId) {
        const res = await updateLinkAction(editingId, { name, url, description, category });
        if (res.success && res.data) {
          setLinks((prev) => prev.map((l) => (l.id === editingId ? (res.data as ExternalLinkItem) : l)));
          await toastSuccess("Enlace actualizado");
          setIsOpen(false);
        }
      } else {
        const res = await createLinkAction({ name, url, description, category });
        if (res.success && res.data) {
          setLinks((prev) => [res.data as ExternalLinkItem, ...prev]);
          await toastSuccess("Enlace creado exitosamente");
          setIsOpen(false);
        }
      }
    } catch {
      await toastError("Error al guardar enlace");
    } finally {
      setIsPending(false);
    }
  };

  const categories: LinkCategory[] = ["PF", "PATIN", "OTRO"];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Entrenamientos</h1>
          <p className="text-sm text-slate-500">
            Planes de entrenamiento, rutinas físicas y enlaces externos recomendados
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nuevo Enlace
          </button>
        )}
      </div>

      {categories.map((cat) => {
        const catLinks = links.filter((l) => l.category === cat);
        if (catLinks.length === 0 && !canManage) return null;

        return (
          <div key={cat} className="space-y-4">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand-primary" />
              {CATEGORY_LABELS[cat]} ({catLinks.length})
            </h2>

            {catLinks.length === 0 ? (
              <p className="text-xs text-slate-400 italic bg-white p-4 rounded-2xl border border-dashed border-slate-200">
                No hay enlaces registrados en esta categoría aún.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catLinks.map((item) => (
                  <div
                    key={item.id}
                    className={`bg-white rounded-3xl p-5 border shadow-sm flex flex-col justify-between transition-all ${
                      item.isActive ? "border-pink-50" : "border-slate-100 opacity-60"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-purple-50 text-secondary">
                          {item.category}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-pink-50 text-brand-primary text-xs font-bold hover:bg-pink-100 transition-colors flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Abrir
                      </a>

                      {canManage && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleToggle(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                            title="Alternar estado"
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEdit(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-primary"
                            title="Editar"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-pink-50 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? "Editar Enlace" : "Nuevo Enlace de Entrenamiento"}
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Nombre del Enlace *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Rutina de Core y Flexibilidad"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">URL Destino *</label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://youtube.com/..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Categoría</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as LinkCategory)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none bg-white font-medium"
                >
                  <option value="PATIN">Patinaje Artístico</option>
                  <option value="PF">Preparación Física</option>
                  <option value="OTRO">Otros Recursos</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Descripción (opcional)</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Rutina semanal de 20 minutos recomendada..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
                />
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
