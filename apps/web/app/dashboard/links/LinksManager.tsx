"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, ExternalLink, X, ClipboardCheck } from "lucide-react";
import {
  createLinkAction,
  updateLinkAction,
  deleteLinkAction,
  toggleLinkAction,
  type LinkCategory,
  type AudienceInput,
} from "../../actions/link-actions";
import { confirmDanger, toastSuccess, toastError, showPlanLimitReached } from "../../../lib/confirm";
import { mapActionError } from "../../../lib/error-messages";
import StatusBadge from "../../../components/ui/StatusBadge";
import { LinkAudienceSelector } from "../../../components/links/LinkAudienceSelector";
import { AttendanceModal } from "../../../components/links/AttendanceModal";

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
  PATIN: "Patinaje Artístico",
  OTRO: "Otros Recursos",
};

export default function LinksManager({
  initialLinks,
  canManage,
}: {
  initialLinks: ExternalLinkItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [links, setLinks] = useState(initialLinks);

  useEffect(() => {
    setLinks(initialLinks);
  }, [initialLinks]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<LinkCategory>("PATIN");
  const [audience, setAudience] = useState<AudienceInput>({ mode: "all" });
  const [isPending, setIsPending] = useState(false);
  const [attModal, setAttModal] = useState<{ id: string; name: string } | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setUrl("");
    setDescription("");
    setCategory("PATIN");
    setAudience({ mode: "all" });
    setIsOpen(true);
  };

  const openEdit = (item: ExternalLinkItem) => {
    setEditingId(item.id);
    setName(item.name);
    setUrl(item.url);
    setDescription(item.description || "");
    setCategory(item.category as LinkCategory);
    setAudience({ mode: "all" });
    setIsOpen(true);
  };

  const handleToggle = async (id: string) => {
    const prevLinks = links;
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, isActive: !l.isActive } : l)));
    try {
      const res = await toggleLinkAction(id);
      if (res.success && res.data) {
        setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, isActive: res.data!.isActive } : l)));
        await toastSuccess("Estado del enlace actualizado");
        router.refresh();
      } else {
        setLinks(prevLinks);
        await toastError("Error al alternar enlace");
      }
    } catch {
      setLinks(prevLinks);
      await toastError("Error al alternar enlace");
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar enlace?",
      text: "Esta acción no se puede deshacer.",
      confirmButtonText: "Sí, eliminar",
    });
    if (!ok) return;
    const prevLinks = links;
    setLinks((prev) => prev.filter((l) => l.id !== id));
    try {
      const res = await deleteLinkAction(id);
      if (res.success) {
        await toastSuccess("Enlace eliminado");
        router.refresh();
      } else {
        setLinks(prevLinks);
        await toastError("Error al eliminar enlace");
      }
    } catch {
      setLinks(prevLinks);
      await toastError("Error al eliminar enlace");
    }
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    const res = await updateLinkAction(editingId, { name, url, description, category, audience });
    if (res.success && res.data) {
      setLinks((prev) => prev.map((l) => (l.id === editingId ? (res.data as ExternalLinkItem) : l)));
      await toastSuccess("Enlace actualizado");
      setIsOpen(false);
      router.refresh();
    } else if (res.error) {
      await toastError(mapActionError(res.error, "Error al actualizar el enlace."));
    }
  };

  const handleCreate = async () => {
    const res = await createLinkAction({ name, url, description, category, audience });
    if (res.error === "PLAN_LIMIT_REACHED") {
      await showPlanLimitReached({ message: res.message ?? "Límite de plan alcanzado" });
      return;
    }
    if (res.success && res.data) {
      setLinks((prev) => [res.data as ExternalLinkItem, ...prev]);
      await toastSuccess("Enlace creado exitosamente");
      setIsOpen(false);
      router.refresh();
    } else if (res.error) {
      await toastError(mapActionError(res.error, "Error al crear el enlace."));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      if (editingId) await handleUpdate();
      else await handleCreate();
    } catch {
      await toastError("Error al guardar enlace");
    } finally {
      setIsPending(false);
    }
  };

  const categories: LinkCategory[] = ["PF", "PATIN", "OTRO"];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Entrenamientos</h1>
          <p className="text-xs md:text-sm text-slate-500">Planes de entrenamiento, rutinas y recursos externos</p>
        </div>
        {canManage && (
          <button
            onClick={openCreate}
            className="px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Plus className="w-4 h-4" /> Nuevo Enlace
          </button>
        )}
      </div>

      {categories.map((cat) => {
        const catLinks = links.filter((l) => l.category === cat);
        if (catLinks.length === 0 && !canManage) return null;

        return (
          <div key={cat} className="space-y-4">
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--brand-primary)" }} />
              {CATEGORY_LABELS[cat]} ({catLinks.length})
            </h2>
            {catLinks.length === 0 ? (
              <p className="text-xs text-slate-400 italic bg-white p-4 rounded-2xl border border-dashed border-slate-200">
                No hay enlaces registrados en esta categoría aún.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catLinks.map((item) => (
                  <div key={item.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
                        <StatusBadge active={item.isActive} onClick={canManage ? () => handleToggle(item.id) : undefined} size="sm" />
                      </div>
                      {item.description && <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{item.description}</p>}
                    </div>

                    <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-bold transition-colors flex items-center gap-1.5 min-h-[44px]" style={{ color: "var(--brand-primary)" }}>
                        <ExternalLink className="w-3.5 h-3.5" /> Abrir
                      </a>
                      {canManage && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setAttModal({ id: item.id, name: item.name })}
                            className="p-2 rounded-xl text-slate-400 hover:text-pink-600 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            title="Tomar Asistencia"
                          >
                            <ClipboardCheck className="w-4 h-4" />
                          </button>
                          <button onClick={() => openEdit(item)} className="p-2 rounded-xl text-slate-400 hover:text-slate-700 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer" title="Editar">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 rounded-xl text-slate-400 hover:text-rose-500 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer" title="Eliminar">
                            <Trash2 className="w-4 h-4" />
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
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">{editingId ? "Editar Enlace" : "Nuevo Enlace de Entrenamiento"}</h3>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Cerrar modal" className="text-slate-600 hover:text-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="link-name" className="text-xs font-bold text-slate-700">Nombre del Enlace *</label>
                <input id="link-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Rutina de Core" className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]" />
              </div>
              <div className="space-y-1">
                <label htmlFor="link-url" className="text-xs font-bold text-slate-700">URL Destino *</label>
                <input id="link-url" type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]" />
              </div>
              <div className="space-y-1">
                <label htmlFor="link-category" className="text-xs font-bold text-slate-700">Categoría</label>
                <select id="link-category" value={category} onChange={(e) => setCategory(e.target.value as LinkCategory)} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none bg-white font-medium min-h-[44px]">
                  <option value="PATIN">Patinaje Artístico</option>
                  <option value="PF">Preparación Física</option>
                  <option value="OTRO">Otros Recursos</option>
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="link-description" className="text-xs font-bold text-slate-700">Descripción (opcional)</label>
                <textarea id="link-description" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Rutina..." className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium" />
              </div>

              <LinkAudienceSelector value={audience} onChange={setAudience} />

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 min-h-[44px]">Cancelar</button>
                <button type="submit" disabled={isPending} className="px-5 py-2 rounded-xl text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-50 min-h-[44px]" style={{ backgroundColor: "var(--brand-primary)" }}>
                  {isPending ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {attModal && (
        <AttendanceModal
          linkId={attModal.id}
          linkTitle={attModal.name}
          isOpen={Boolean(attModal)}
          onClose={() => setAttModal(null)}
        />
      )}
    </div>
  );
}
