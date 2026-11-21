"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTenantWithOwner } from "../../../actions/super-admin-actions";
import { toastSuccess, toastError } from "../../../../lib/confirm";

export default function NewTenantForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slug || slug === name.toLowerCase().replace(/[^a-z0-9]/g, "-")) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createTenantWithOwner({
        name: name.trim(),
        slug: slug.trim(),
        adminEmail: adminEmail.trim(),
        adminPassword,
      });

      const tenantId = (res as { tenantId?: string; data?: { tenantId?: string } }).tenantId ?? res.data?.tenantId;
      if (res.success && tenantId) {
        await toastSuccess("Club y cuenta OWNER creados exitosamente");
        router.push(`/super-admin/tenants/${tenantId}`);
        router.refresh();
      } else {
        await toastError(
          res.error === "slug_already_exists"
            ? "El slug ya se encuentra en uso por otro club"
            : "Error al crear el club. Revisa los datos ingresados"
        );
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-w-xl bg-white border border-[#E5E0D8] p-8 rounded-3xl shadow-sm"
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#4B5563] mb-1.5">
            Nombre del Club
          </label>
          <input
            type="text"
            required
            placeholder="Club Deportivo Patín Estrellas"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm focus:border-[#7C3AED] outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#4B5563] mb-1.5">
            Slug (Identificador URL)
          </label>
          <div className="flex items-center">
            <span className="px-3 py-2.5 bg-[#FAF7F2] text-[#6B7280] text-sm rounded-l-xl border border-r-0 border-[#E5E0D8] font-mono">
              /
            </span>
            <input
              type="text"
              required
              pattern="^[a-z0-9-]+$"
              placeholder="estrellas"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="w-full px-3.5 py-2.5 rounded-r-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm font-mono focus:border-[#7C3AED] outline-none"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5E0D8] space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#7C3AED]">
            Usuario Administrador (OWNER)
          </h3>

          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1.5">
              Correo del Administrador
            </label>
            <input
              type="email"
              required
              placeholder="directora@estrellas.cl"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm focus:border-[#7C3AED] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5563] mb-1.5">
              Contraseña Inicial
            </label>
            <input
              type="password"
              required
              minLength={8}
              placeholder="Mínimo 8 caracteres"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E0D8] text-[#1F2937] placeholder:text-[#9CA3AF] text-sm focus:border-[#7C3AED] outline-none"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5E0D8] flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm transition disabled:opacity-50 cursor-pointer min-h-[44px]"
        >
          {isPending ? "Creando…" : "Crear Club y Owner"}
        </button>
      </div>
    </form>
  );
}
