"use client";

import * as React from "react";
import { useActionState, useEffect, useState } from "react";
import { createMember } from "../../app/actions/member-actions";
import { X } from "lucide-react";
import { z } from "zod";
import Swal from "sweetalert2";
import { toastSuccess } from "../../lib/confirm";

interface MemberFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const memberFormClientSchema = z
  .object({
    firstName: z.string().min(2, "El nombre es obligatorio"),
    lastName: z.string().min(2, "El apellido es obligatorio"),
    birthDate: z.string().optional(),
    displayName: z.string().optional(),
    phone: z.string().optional(),
    level: z.coerce.number().min(1).max(10).default(1),
    createUserAccount: z.boolean().default(true),
    email: z.string().email("Email inválido").optional().or(z.literal("")),
    guardianEmail: z.string().email("Email del tutor inválido").optional().or(z.literal(""))
  })
  .refine(
    (d) => !d.birthDate || !checkIsMinor(d.birthDate) || Boolean(d.guardianEmail && d.guardianEmail.trim()),
    { message: "El correo del tutor es obligatorio para menores de 14 años", path: ["guardianEmail"] }
  )
  .refine(
    (d) => !d.createUserAccount || Boolean(d.email && d.email.trim()),
    { message: "El correo es obligatorio para crear la cuenta de usuario", path: ["email"] }
  );

function checkIsMinor(birthDateStr: string, minAge = 14): boolean {
  if (!birthDateStr) return false;
  const b = new Date(birthDateStr);
  if (isNaN(b.getTime())) return false;
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age < minAge;
}

function calculateDisplayAge(birthDateStr: string): number | null {
  if (!birthDateStr) return null;
  const b = new Date(birthDateStr);
  if (isNaN(b.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age >= 0 ? age : null;
}

export default function MemberForm({ onClose, onSuccess }: MemberFormProps) {
  const [state, formAction, isPending] = useActionState(createMember, {});
  const [birthDate, setBirthDate] = useState("");
  const [createAccount, setCreateAccount] = useState(true);
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});
  const isMinorAthlete = checkIsMinor(birthDate);
  const displayAge = calculateDisplayAge(birthDate);

  useEffect(() => {
    if (!state.success) return;
    if (state.data?.tempPassword) {
      void Swal.fire({
        title: "¡Cuenta creada exitosamente!",
        html: `
          <div style="text-align: left; padding: 0.5rem 0; font-family: sans-serif;">
            <p style="margin-bottom: 0.5rem; color: #475569; font-size: 0.875rem;">
              Entrega estas credenciales temporales a la deportista:
            </p>
            <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 0.75rem; padding: 0.75rem; margin-bottom: 0.75rem;">
              <p style="margin: 0; font-size: 0.85rem; color: #334155;"><strong>Email:</strong> ${state.data.memberEmail}</p>
              <p style="margin: 0.25rem 0 0; font-size: 0.85rem; color: #334155;"><strong>Contraseña:</strong> <code style="background: #E2E8F0; padding: 2px 6px; border-radius: 4px; font-weight: bold; color: #0F172A;">${state.data.tempPassword}</code></p>
            </div>
            <p style="margin: 0; font-size: 0.75rem; color: #94A3B8;">
              Se solicitará cambiar la contraseña en el primer inicio de sesión.
            </p>
          </div>
        `,
        icon: "success",
        confirmButtonText: "Copiar al portapapeles y continuar",
        showCancelButton: true,
        cancelButtonText: "Cerrar",
        buttonsStyling: false,
        customClass: {
          popup: "rounded-3xl shadow-2xl border border-slate-100",
          confirmButton: "px-5 py-2.5 rounded-xl text-white font-bold mr-2",
          cancelButton: "px-5 py-2.5 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 font-bold"
        },
        didOpen: (popup) => {
          const btn = popup.querySelector(".swal2-confirm") as HTMLElement | null;
          if (btn) btn.style.backgroundColor = "var(--brand-primary)";
        }
      }).then(async (res) => {
        if (res.isConfirmed) {
          const creds = `Email: ${state.data?.memberEmail}\nContraseña: ${state.data?.tempPassword}`;
          await navigator.clipboard.writeText(creds).catch(() => {});
          await toastSuccess("Credenciales copiadas al portapapeles");
        }
        onSuccess();
      });
    } else {
      onSuccess();
    }
  }, [state, onSuccess]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const data = {
      firstName: (formData.get("firstName") as string) || "",
      lastName: (formData.get("lastName") as string) || "",
      birthDate: (formData.get("birthDate") as string) || undefined,
      displayName: (formData.get("displayName") as string) || undefined,
      phone: (formData.get("phone") as string) || undefined,
      level: Number(formData.get("level")) || 1,
      createUserAccount: createAccount,
      email: (formData.get("email") as string) || undefined,
      guardianEmail: (formData.get("guardianEmail") as string) || undefined
    };

    const parsed = memberFormClientSchema.safeParse(data);
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(parsed.error.flatten().fieldErrors);
      return;
    }
    setClientErrors({});
  };

  const errors = {
    firstName: clientErrors.firstName ?? state.errors?.firstName,
    lastName: clientErrors.lastName ?? state.errors?.lastName,
    email: clientErrors.email ?? state.errors?.email,
    guardianEmail: clientErrors.guardianEmail ?? state.errors?.guardianEmail,
    form: state.errors?.form
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-end p-4 bg-slate-900/30 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-md h-full bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
        <header className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Nueva Deportista</h2>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--brand-primary)" }}>
              Registro del club
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar modal"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 hover:text-rose-500 min-h-[44px] min-w-[44px]"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <form action={formAction} onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {errors.form && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold">
              {errors.form[0]}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Nombre *</label>
              <input
                name="firstName"
                required
                placeholder="Ej. Sofía"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
              />
              {errors.firstName && <p className="text-[11px] text-rose-500 font-bold">{errors.firstName[0]}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Apellido *</label>
              <input
                name="lastName"
                required
                placeholder="Ej. González"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
              />
              {errors.lastName && <p className="text-[11px] text-rose-500 font-bold">{errors.lastName[0]}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Apodo deportivo</label>
              <input
                name="displayName"
                placeholder="Ej. Sofi"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Nivel (1-10)</label>
              <select
                name="level"
                defaultValue={1}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium bg-white min-h-[44px]"
              >
                {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Nivel {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700">Fecha de Nacimiento</label>
              {displayAge !== null && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100" style={{ color: "var(--brand-primary)" }}>
                  {displayAge} años
                </span>
              )}
            </div>
            <input
              type="date"
              name="birthDate"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium text-slate-600 min-h-[44px]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Teléfono</label>
            <input
              type="tel"
              name="phone"
              placeholder="+56 9 1234 5678"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium min-h-[44px]"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                name="createUserAccount"
                checked={createAccount}
                onChange={(e) => setCreateAccount(e.target.checked)}
                className="w-4 h-4 rounded"
                style={{ accentColor: "var(--brand-primary)" }}
              />
              <span className="text-xs font-bold text-slate-800">
                Crear cuenta de acceso para la deportista
              </span>
            </label>
          </div>

          {createAccount && (
            <div className="space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-100">
              <label className="text-xs font-bold text-slate-700">Correo para login *</label>
              <input
                type="email"
                name="email"
                required={createAccount}
                placeholder="deportista@club.com"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium bg-white min-h-[44px]"
              />
              {errors.email && <p className="text-[11px] text-rose-500 font-bold">{errors.email[0]}</p>}
              <p className="text-[10px] text-slate-500">
                Se generará una contraseña temporal automática al guardar.
              </p>
            </div>
          )}

          {isMinorAthlete && (
            <div className="space-y-1 bg-amber-50/60 p-3 rounded-2xl border border-amber-200">
              <label className="text-xs font-bold text-amber-900">Email del Tutor Legal * (COPPA)</label>
              <input
                type="email"
                name="guardianEmail"
                required
                placeholder="apoderado@familia.cl"
                className="w-full px-3 py-2 text-sm rounded-xl border border-amber-200 outline-none font-medium bg-white min-h-[44px]"
              />
              {errors.guardianEmail && (
                <p className="text-[11px] text-rose-500 font-bold">{errors.guardianEmail[0]}</p>
              )}
            </div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer min-h-[44px]"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              {isPending ? "Guardando..." : "Crear Deportista"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
