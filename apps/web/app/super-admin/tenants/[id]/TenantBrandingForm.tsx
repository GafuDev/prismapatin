"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateTenantBranding } from "../../../actions/super-admin-actions";
import { toastSuccess, toastError } from "../../../../lib/confirm";

interface TenantBrandingFormProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    logoUrl?: string | null;
  };
}

export default function TenantBrandingForm({ tenant }: TenantBrandingFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [primaryColor, setPrimaryColor] = useState(tenant.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(tenant.secondaryColor);
  const [accentColor, setAccentColor] = useState(tenant.accentColor);
  const [logoUrl, setLogoUrl] = useState(tenant.logoUrl ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateTenantBranding(tenant.id, {
        primaryColor,
        secondaryColor,
        accentColor,
        logoUrl: logoUrl.trim() || undefined,
      });

      if (res.success) {
        await toastSuccess("Identidad de marca actualizada con éxito");
        router.push("/super-admin");
        router.refresh();
      } else {
        await toastError("Error al guardar la configuración");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl bg-slate-900 border border-slate-800 p-8 rounded-2xl">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 mb-1">Nombre</label>
          <input
            type="text"
            value={tenant.name}
            disabled
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/50 border border-slate-800 text-slate-400 text-sm font-medium cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-400 mb-1">Slug</label>
          <input
            type="text"
            value={tenant.slug}
            disabled
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/50 border border-slate-800 text-slate-400 text-sm font-mono cursor-not-allowed"
          />
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-slate-800">
        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">Color Primario (Acción)</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              pattern="^#[0-9A-Fa-f]{6}$"
              required
              className="w-36 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-sm uppercase"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">Color Secundario (Gradientes)</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
              pattern="^#[0-9A-Fa-f]{6}$"
              required
              className="w-36 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-sm uppercase"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">Color de Acento</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              pattern="^#[0-9A-Fa-f]{6}$"
              required
              className="w-36 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-sm uppercase"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">URL del Logo (Opcional)</label>
          <input
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://ejemplo.com/logo.png"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800 flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-sm transition disabled:opacity-50 cursor-pointer"
        >
          {isPending ? "Guardando…" : "Guardar Cambios"}
        </button>
      </div>
    </form>
  );
}

