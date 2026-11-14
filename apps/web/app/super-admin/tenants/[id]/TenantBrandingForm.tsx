"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PlanTier } from "@repo/db";
import { updateTenantBranding, updateTenantPlan } from "../../../actions/super-admin-actions";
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
    plan: PlanTier;
    planExpiresAt: Date | null;
  };
}

function TenantPlanSection({
  tenantId,
  initialPlan,
  initialExpiresAt,
  onUpdated,
}: {
  tenantId: string;
  initialPlan: PlanTier;
  initialExpiresAt: Date | null;
  onUpdated: () => void;
}) {
  const [plan, setPlan] = useState<PlanTier>(initialPlan);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt?.toISOString().split("T")[0] ?? "");
  const [isPending, setIsPending] = useState(false);

  const handleSavePlan = async () => {
    setIsPending(true);
    try {
      const result = await updateTenantPlan({
        tenantId,
        plan,
        planExpiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      });
      if (result.success) {
        await toastSuccess("Plan actualizado");
        onUpdated();
      } else {
        await toastError("Error al actualizar el plan");
      }
    } catch {
      await toastError("Error al actualizar el plan");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <section className="bg-white rounded-3xl border border-[#E5E0D8] p-6 space-y-4">
      <div>
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">Plan de Suscripción</h3>
        <p className="text-xs text-slate-400 mt-1">Define los límites del club. Los cambios aplican al instante.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Plan</label>
          <select
            value={plan}
            onChange={(e) => setPlan(e.target.value as PlanTier)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="BASIC">BASIC · 10 deportistas · Gratis</option>
            <option value="PREMIUM">PREMIUM · 20 deportistas · $29.990/mes</option>
            <option value="ULTRA">ULTRA · 30 deportistas · $49.990/mes</option>
            <option value="FEDERATED">FEDERATED · ilimitado · $99.990/mes</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Vencimiento (opcional)</label>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            placeholder="Sin vencimiento"
          />
          <p className="text-[10px] text-slate-400 mt-1">Dejar vacío = sin vencimiento (FEDERATED).</p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSavePlan}
        disabled={isPending}
        className="px-6 py-2 rounded-xl bg-[#7C3AED] text-white text-sm font-bold hover:bg-[#6D28D9] disabled:opacity-50 cursor-pointer min-h-[44px]"
      >
        {isPending ? "Guardando..." : "Guardar plan"}
      </button>
    </section>
  );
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
    <div className="space-y-6 max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-white border border-[#E5E0D8] p-8 rounded-3xl shadow-sm"
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1">Nombre</label>
            <input
              type="text"
              value={tenant.name}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5E0D8] text-[#6B7280] text-sm font-medium cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1">Slug</label>
            <input
              type="text"
              value={tenant.slug}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5E0D8] text-[#6B7280] text-sm font-mono cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-[#E5E0D8]">
          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1.5">Color Primario (Acción)</label>
            <div className="flex items-center gap-3">
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
              <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} pattern="^#[0-9A-Fa-f]{6}$" required className="w-36 px-3 py-2 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] font-mono text-sm uppercase" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1.5">Color Secundario (Gradientes)</label>
            <div className="flex items-center gap-3">
              <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
              <input type="text" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} pattern="^#[0-9A-Fa-f]{6}$" required className="w-36 px-3 py-2 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] font-mono text-sm uppercase" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1.5">Color de Acento</label>
            <div className="flex items-center gap-3">
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
              <input type="text" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} pattern="^#[0-9A-Fa-f]{6}$" required className="w-36 px-3 py-2 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] font-mono text-sm uppercase" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1.5">URL del Logo (Opcional)</label>
            <input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="https://ejemplo.com/logo.png" className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm" />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5E0D8] flex justify-end">
          <button type="submit" disabled={isPending} className="px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm transition disabled:opacity-50 cursor-pointer min-h-[44px]">
            {isPending ? "Guardando…" : "Guardar Cambios"}
          </button>
        </div>
      </form>

      <TenantPlanSection
        tenantId={tenant.id}
        initialPlan={tenant.plan}
        initialExpiresAt={tenant.planExpiresAt}
        onUpdated={() => router.refresh()}
      />
    </div>
  );
}
