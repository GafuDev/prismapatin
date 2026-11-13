"use client";

import * as React from "react";
import { useState } from "react";
import { Building2, Mail, Phone, Globe, Share2, MapPin, Calendar, Save, Shield } from "lucide-react";
import { updateClubProfileAction } from "../../../actions/club-actions";
import { toastSuccess, toastError } from "../../../../lib/confirm";
import ClubLogoUploader from "./ClubLogoUploader";

interface TenantProfileData {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  description: string | null;
  city: string | null;
  country: string | null;
  website: string | null;
  instagramUrl: string | null;
  phone: string | null;
  contactEmail: string | null;
  foundedYear: number | null;
}

export default function ClubProfileForm({ tenant }: { tenant: TenantProfileData }) {
  const [isPending, setIsPending] = useState(false);
  const [description, setDescription] = useState(tenant.description || "");
  const [contactEmail, setContactEmail] = useState(tenant.contactEmail || "");
  const [phone, setPhone] = useState(tenant.phone || "");
  const [website, setWebsite] = useState(tenant.website || "");
  const [instagramUrl, setInstagramUrl] = useState(tenant.instagramUrl || "");
  const [city, setCity] = useState(tenant.city || "");
  const [country, setCountry] = useState(tenant.country || "Chile");
  const [foundedYear, setFoundedYear] = useState(tenant.foundedYear ? String(tenant.foundedYear) : "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      const res = await updateClubProfileAction({
        description,
        contactEmail,
        phone,
        website,
        instagramUrl,
        city,
        country,
        foundedYear: foundedYear ? parseInt(foundedYear, 10) : undefined
      });
      if (!res.success) {
        await toastError(res.error || "No se pudo actualizar el perfil del club");
      } else {
        await toastSuccess("Perfil del club guardado exitosamente");
      }
    } catch {
      await toastError("Error inesperado al guardar");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
      {/* Cabecera / Identidad */}
      <div className="bg-white rounded-3xl border border-pink-50 shadow-sm p-6 space-y-6">
        <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-slate-100">
          <ClubLogoUploader
            currentLogoUrl={tenant.logoUrl}
            clubName={tenant.name}
          />
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <h1 className="text-2xl font-black text-slate-900">{tenant.name}</h1>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold flex items-center gap-1">
                <Shield className="w-3 h-3 text-brand-primary" />
                Oficial
              </span>
            </div>
            <p className="text-xs font-mono text-slate-400">slug: {tenant.slug}</p>
            <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 inline-block font-medium">
              El nombre y slug del club son inmutables por seguridad.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-primary" />
            Descripción institucional / Misión del Club
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Fundado para formar deportistas en patinaje artístico..."
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
          />
        </div>
      </div>

      {/* Contacto y Redes */}
      <div className="bg-white rounded-3xl border border-pink-50 shadow-sm p-6 space-y-4">
        <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          Canales de Contacto
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              Email de Contacto
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="contacto@patinaje.cl"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              Teléfono de Contacto
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+56 9 8765 4321"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              Sitio Web
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://miclub.cl"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-slate-400" />
              Instagram URL
            </label>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/miclub"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
        </div>
      </div>

      {/* Ubicación e Historia */}
      <div className="bg-white rounded-3xl border border-pink-50 shadow-sm p-6 space-y-4">
        <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          Ubicación e Historia
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Ciudad
            </label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Santiago"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              País
            </label>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Chile"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Año de Fundación
            </label>
            <input
              type="number"
              min={1900}
              max={2099}
              value={foundedYear}
              onChange={(e) => setFoundedYear(e.target.value)}
              placeholder="2018"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
        </div>
      </div>

      {/* Botón Guardar */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-8 py-3 rounded-xl bg-brand-primary text-white font-bold text-sm shadow-md hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Guardando..." : "Guardar Perfil del Club"}
        </button>
      </div>
    </form>
  );
}
