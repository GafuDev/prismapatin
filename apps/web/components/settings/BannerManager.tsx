"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, Eye, EyeOff, Megaphone } from "lucide-react";
import {
  createBannerAction,
  updateBannerAction,
  toggleBannerAction,
  deleteBannerAction,
} from "../../app/actions/banner-actions";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";
import BannerFormFields, { DEFAULT_COLOR, DEFAULT_ICON } from "./BannerFormFields";

export interface ManagedBanner {
  id: string;
  title: string;
  description: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  color: string;
  icon: string | null;
  order: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
}

function BannerItemActions({
  banner,
  isPending,
  onToggle,
  onEdit,
  onDelete,
}: {
  banner: ManagedBanner;
  isPending: boolean;
  onToggle: (id: string) => void;
  onEdit: (b: ManagedBanner) => void;
  onDelete: (id: string, title: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
      <button
        type="button"
        onClick={() => onToggle(banner.id)}
        disabled={isPending}
        className="p-2 rounded-xl hover:bg-slate-50 text-slate-600 disabled:opacity-50 cursor-pointer"
        aria-label={banner.isActive ? "Desactivar banner" : "Activar banner"}
      >
        {banner.isActive ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
      </button>
      <button
        type="button"
        onClick={() => onEdit(banner)}
        className="px-3 py-1.5 text-xs font-bold text-slate-700 rounded-xl hover:bg-slate-100 cursor-pointer"
      >
        Editar
      </button>
      <button
        type="button"
        onClick={() => onDelete(banner.id, banner.title)}
        disabled={isPending}
        className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl disabled:opacity-50 cursor-pointer"
        aria-label="Eliminar banner"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function BannerListItem({
  banner,
  isPending,
  onToggle,
  onEdit,
  onDelete,
}: {
  banner: ManagedBanner;
  isPending: boolean;
  onToggle: (id: string) => void;
  onEdit: (b: ManagedBanner) => void;
  onDelete: (id: string, title: string) => void;
}) {
  return (
    <div className="p-4 rounded-2xl border border-slate-100 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 text-white"
          style={{ backgroundColor: banner.color }}
        >
          {banner.icon || <Megaphone className="w-5 h-5" />}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 truncate">{banner.title}</p>
          {banner.description && (
            <p className="text-xs text-slate-500 truncate max-w-md">{banner.description}</p>
          )}
        </div>
      </div>
      <BannerItemActions
        banner={banner}
        isPending={isPending}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}

export default function BannerManager({ initialBanners }: { initialBanners: ManagedBanner[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");
  const [color, setColor] = useState<string>(DEFAULT_COLOR);
  const [icon, setIcon] = useState<string>(DEFAULT_ICON);

  const resetForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCtaLabel("");
    setCtaUrl("");
  };

  const handleStartEdit = (b: ManagedBanner) => {
    setEditingId(b.id);
    setIsCreating(true);
    setTitle(b.title);
    setDescription(b.description ?? "");
    setCtaLabel(b.ctaLabel ?? "");
    setCtaUrl(b.ctaUrl ?? "");
    setColor(b.color);
    setIcon(b.icon ?? DEFAULT_ICON);
  };

  const handleSave = () => {
    if (title.length < 3) return void toastError("El título debe tener al menos 3 caracteres");
    startTransition(async () => {
      const payload = { title, description, ctaLabel, ctaUrl, color, icon };
      const res = editingId
        ? await updateBannerAction(editingId, payload)
        : await createBannerAction(payload);
      if (res.success) {
        toastSuccess(editingId ? "Banner actualizado" : "Banner creado");
        resetForm();
        router.refresh();
      } else {
        toastError("Error al guardar banner");
      }
    });
  };

  const handleToggle = (id: string) => {
    startTransition(async () => {
      const res = await toggleBannerAction(id);
      if (res.success) {
        toastSuccess(res.isActive ? "Banner activado" : "Banner desactivado");
        router.refresh();
      }
    });
  };

  const handleDelete = async (id: string, bannerTitle: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar banner?",
      text: `"${bannerTitle}" será eliminado.`,
    });
    if (!ok) return;
    startTransition(async () => {
      const res = await deleteBannerAction(id);
      if (res.success) {
        toastSuccess("Banner eliminado");
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-slate-900">Banners Informativos</h2>
          <p className="text-xs text-slate-500 mt-1">Avisos destacados en el inicio del club.</p>
        </div>
        {!isCreating && (
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <Plus className="w-4 h-4" />
            Nuevo banner
          </button>
        )}
      </div>

      {isCreating && (
        <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900">
            {editingId ? "Editar banner" : "Crear nuevo banner"}
          </h3>
          <BannerFormFields
            title={title} setTitle={setTitle}
            description={description} setDescription={setDescription}
            ctaLabel={ctaLabel} setCtaLabel={setCtaLabel}
            ctaUrl={ctaUrl} setCtaUrl={setCtaUrl}
            color={color} setColor={setColor}
            icon={icon} setIcon={setIcon}
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              <Save className="w-4 h-4" />
              {isPending ? "Guardando…" : "Guardar banner"}
            </button>
          </div>
        </section>
      )}

      <div className="space-y-3">
        {initialBanners.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-100">
            <p className="text-xs text-slate-400">No hay banners creados en este club.</p>
          </div>
        ) : (
          initialBanners.map((b) => (
            <BannerListItem
              key={b.id}
              banner={b}
              isPending={isPending}
              onToggle={handleToggle}
              onEdit={handleStartEdit}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
