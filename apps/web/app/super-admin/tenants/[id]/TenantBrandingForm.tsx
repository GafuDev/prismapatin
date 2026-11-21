"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PlanTier } from "@repo/db";
import { updateTenantBranding, updateTenantPlan } from "../../../actions/super-admin-actions";
import type { TenantBrandingInput } from "../../../actions/super-admin-actions";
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
    description?: string | null;
    city?: string | null;
    country?: string | null;
    website?: string | null;
    instagramUrl?: string | null;
    phone?: string | null;
    contactEmail?: string | null;
    foundedYear?: number | null;
    plan: PlanTier;
    planExpiresAt: Date | null;
  };
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#4B5563] mb-1.5">{label}</label>
      <div className="flex items-center gap-3">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} pattern="^#[0-9A-Fa-f]{6}$" required className="w-36 px-3 py-2 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] font-mono text-sm uppercase" />
      </div>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#4B5563] mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm" />
    </div>
  );
}

function TextareaInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#4B5563] mb-1">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm resize-none" />
    </div>
  );
}

function PlanFormFields({ plan, setPlan, expiresAt, setExpiresAt }: { plan: PlanTier; setPlan: (p: PlanTier) => void; expiresAt: string; setExpiresAt: (d: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Plan</label>
        <select value={plan} onChange={(e) => setPlan(e.target.value as PlanTier)} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm">
          <option value="BASIC">BASIC · 10 deportistas · Gratis</option>
          <option value="PREMIUM">PREMIUM · 20 deportistas · $29.990/mes</option>
          <option value="ULTRA">ULTRA · 30 deportistas · $49.990/mes</option>
          <option value="FEDERATED">FEDERATED · ilimitado · $99.990/mes</option>
        </select>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Vencimiento (opcional)</label>
        <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm" placeholder="Sin vencimiento" />
        <p className="text-[10px] text-slate-400 mt-1">Dejar vacío = sin vencimiento (FEDERATED).</p>
      </div>
    </div>
  );
}

async function savePlanAction(tenantId: string, plan: PlanTier, expiresAt: string, onUpdated: () => void) {
  const result = await updateTenantPlan({ tenantId, plan, planExpiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined });
  if (result.success) {
    await toastSuccess("Plan actualizado");
    onUpdated();
  } else {
    await toastError("Error al actualizar el plan");
  }
}

function TenantPlanSection({ tenantId, initialPlan, initialExpiresAt, onUpdated }: { tenantId: string; initialPlan: PlanTier; initialExpiresAt: Date | null; onUpdated: () => void }) {
  const [plan, setPlan] = useState<PlanTier>(initialPlan);
  const [expiresAt, setExpiresAt] = useState(initialExpiresAt?.toISOString().split("T")[0] ?? "");
  const [isPending, setIsPending] = useState(false);

  React.useEffect(() => {
    setPlan(initialPlan);
    setExpiresAt(initialExpiresAt?.toISOString().split("T")[0] ?? "");
  }, [initialPlan, initialExpiresAt]);

  const handleSave = async () => {
    setIsPending(true);
    try {
      await savePlanAction(tenantId, plan, expiresAt, onUpdated);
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
      <PlanFormFields plan={plan} setPlan={setPlan} expiresAt={expiresAt} setExpiresAt={setExpiresAt} />
      <button type="button" onClick={handleSave} disabled={isPending} className="px-6 py-2 rounded-xl bg-[#7C3AED] text-white text-sm font-bold hover:bg-[#6D28D9] disabled:opacity-50 cursor-pointer min-h-11">
        {isPending ? "Guardando..." : "Guardar plan"}
      </button>
    </section>
  );
}

function ClubLocationFields(p: { city: string; setCity: (v: string) => void; country: string; setCountry: (v: string) => void; phone: string; setPhone: (v: string) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <TextInput label="Ciudad" value={p.city} onChange={p.setCity} placeholder="Santiago" />
      <TextInput label="País (código ISO)" value={p.country} onChange={p.setCountry} placeholder="CL" />
      <TextInput label="Teléfono" value={p.phone} onChange={p.setPhone} placeholder="+56912345678" type="tel" />
    </div>
  );
}

function ClubOnlineFields(p: { website: string; setWebsite: (v: string) => void; instagramUrl: string; setInstagramUrl: (v: string) => void; contactEmail: string; setContactEmail: (v: string) => void; foundedYear: string; setFoundedYear: (v: string) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TextInput label="Email de Contacto" value={p.contactEmail} onChange={p.setContactEmail} placeholder="contacto@club.cl" type="email" />
      <TextInput label="Año de Fundación" value={p.foundedYear} onChange={p.setFoundedYear} placeholder="2020" type="number" />
      <TextInput label="Sitio Web" value={p.website} onChange={p.setWebsite} placeholder="https://club.cl" type="url" />
      <TextInput label="Instagram" value={p.instagramUrl} onChange={p.setInstagramUrl} placeholder="https://instagram.com/club" type="url" />
    </div>
  );
}

function ClubDetailsSection(p: {
  description: string; setDescription: (v: string) => void;
  city: string; setCity: (v: string) => void;
  country: string; setCountry: (v: string) => void;
  phone: string; setPhone: (v: string) => void;
  website: string; setWebsite: (v: string) => void;
  instagramUrl: string; setInstagramUrl: (v: string) => void;
  contactEmail: string; setContactEmail: (v: string) => void;
  foundedYear: string; setFoundedYear: (v: string) => void;
}) {
  return (
    <div className="space-y-4 pt-4 border-t border-[#E5E0D8]">
      <h3 className="text-sm font-black uppercase tracking-wider text-slate-500">Datos del Club</h3>
      <TextareaInput label="Descripción" value={p.description} onChange={p.setDescription} placeholder="Descripción del club deportivo..." />
      <ClubLocationFields city={p.city} setCity={p.setCity} country={p.country} setCountry={p.setCountry} phone={p.phone} setPhone={p.setPhone} />
      <ClubOnlineFields website={p.website} setWebsite={p.setWebsite} instagramUrl={p.instagramUrl} setInstagramUrl={p.setInstagramUrl} contactEmail={p.contactEmail} setContactEmail={p.setContactEmail} foundedYear={p.foundedYear} setFoundedYear={p.setFoundedYear} />
    </div>
  );
}

function BrandColorsSection(p: {
  primaryColor: string; setPrimaryColor: (v: string) => void;
  secondaryColor: string; setSecondaryColor: (v: string) => void;
  accentColor: string; setAccentColor: (v: string) => void;
  logoUrl: string; setLogoUrl: (v: string) => void;
}) {
  return (
    <div className="space-y-4 pt-2 border-t border-[#E5E0D8]">
      <ColorInput label="Color Primario (Acción)" value={p.primaryColor} onChange={p.setPrimaryColor} />
      <ColorInput label="Color Secundario (Gradientes)" value={p.secondaryColor} onChange={p.setSecondaryColor} />
      <ColorInput label="Color de Acento" value={p.accentColor} onChange={p.setAccentColor} />
      <TextInput label="URL del Logo (Opcional)" value={p.logoUrl} onChange={p.setLogoUrl} placeholder="https://ejemplo.com/logo.png" type="url" />
    </div>
  );
}

function TenantHeaderFields({ name, slug }: { name: string; slug: string }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-[#4B5563] mb-1">Nombre</label>
        <input type="text" value={name} disabled className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5E0D8] text-[#6B7280] text-sm font-medium cursor-not-allowed" />
      </div>
      <div>
        <label className="block text-xs font-bold text-[#4B5563] mb-1">Slug</label>
        <input type="text" value={slug} disabled className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5E0D8] text-[#6B7280] text-sm font-mono cursor-not-allowed" />
      </div>
    </div>
  );
}

async function submitBranding(tenantId: string, payload: TenantBrandingInput, router: ReturnType<typeof useRouter>) {
  const res = await updateTenantBranding(tenantId, payload);
  if (res.success) {
    await toastSuccess("Identidad de marca actualizada con éxito");
    router.push("/super-admin");
    router.refresh();
  } else {
    await toastError("Error al guardar la configuración");
  }
}

export default function TenantBrandingForm({ tenant }: TenantBrandingFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [primaryColor, setPrimaryColor] = useState(tenant.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(tenant.secondaryColor);
  const [accentColor, setAccentColor] = useState(tenant.accentColor);
  const [logoUrl, setLogoUrl] = useState(tenant.logoUrl ?? "");
  const [description, setDescription] = useState(tenant.description ?? "");
  const [city, setCity] = useState(tenant.city ?? "");
  const [country, setCountry] = useState(tenant.country ?? "CL");
  const [website, setWebsite] = useState(tenant.website ?? "");
  const [instagramUrl, setInstagramUrl] = useState(tenant.instagramUrl ?? "");
  const [phone, setPhone] = useState(tenant.phone ?? "");
  const [contactEmail, setContactEmail] = useState(tenant.contactEmail ?? "");
  const [foundedYear, setFoundedYear] = useState(tenant.foundedYear ? String(tenant.foundedYear) : "");

  React.useEffect(() => {
    setPrimaryColor(tenant.primaryColor);
    setSecondaryColor(tenant.secondaryColor);
    setAccentColor(tenant.accentColor);
    setLogoUrl(tenant.logoUrl ?? "");
    setDescription(tenant.description ?? "");
    setCity(tenant.city ?? "");
    setCountry(tenant.country ?? "CL");
    setWebsite(tenant.website ?? "");
    setInstagramUrl(tenant.instagramUrl ?? "");
    setPhone(tenant.phone ?? "");
    setContactEmail(tenant.contactEmail ?? "");
    setFoundedYear(tenant.foundedYear ? String(tenant.foundedYear) : "");
  }, [tenant]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await submitBranding(
        tenant.id,
        {
          primaryColor, secondaryColor, accentColor,
          logoUrl: logoUrl.trim() || undefined,
          description: description.trim() || undefined,
          city: city.trim() || undefined,
          country: country.trim() || undefined,
          website: website.trim() || undefined,
          instagramUrl: instagramUrl.trim() || undefined,
          phone: phone.trim() || undefined,
          contactEmail: contactEmail.trim() || undefined,
          foundedYear: foundedYear ? parseInt(foundedYear, 10) : null,
        },
        router
      );
    });
  };

  return (
    <div className="space-y-6 max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-[#E5E0D8] p-8 rounded-3xl shadow-sm">
        <TenantHeaderFields name={tenant.name} slug={tenant.slug} />
        <BrandColorsSection primaryColor={primaryColor} setPrimaryColor={setPrimaryColor} secondaryColor={secondaryColor} setSecondaryColor={setSecondaryColor} accentColor={accentColor} setAccentColor={setAccentColor} logoUrl={logoUrl} setLogoUrl={setLogoUrl} />
        <ClubDetailsSection description={description} setDescription={setDescription} city={city} setCity={setCity} country={country} setCountry={setCountry} phone={phone} setPhone={setPhone} website={website} setWebsite={setWebsite} instagramUrl={instagramUrl} setInstagramUrl={setInstagramUrl} contactEmail={contactEmail} setContactEmail={setContactEmail} foundedYear={foundedYear} setFoundedYear={setFoundedYear} />
        <div className="pt-4 border-t border-[#E5E0D8] flex justify-end">
          <button type="submit" disabled={isPending} className="px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm transition disabled:opacity-50 cursor-pointer min-h-11">
            {isPending ? "Guardando…" : "Guardar Cambios"}
          </button>
        </div>
      </form>
      <TenantPlanSection tenantId={tenant.id} initialPlan={tenant.plan} initialExpiresAt={tenant.planExpiresAt} onUpdated={() => router.refresh()} />
    </div>
  );
}
