"use client";

import React, { useActionState, useEffect, useState } from "react";
import { createMember } from "../../app/actions/member-actions";
import { X } from "lucide-react";
import { z } from "zod";

interface MemberFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

// Validación Zod en cliente
const memberFormClientSchema = z
  .object({
    firstName: z.string().min(2, "El nombre es obligatorio"),
    lastName: z.string().min(2, "El apellido es obligatorio"),
    birthDate: z.string().optional(),
    guardianEmail: z.string().email("Email del tutor inválido").optional().or(z.literal(""))
  })
  .refine(
    (data) => {
      if (!data.birthDate) return true;
      if (checkIsMinor(data.birthDate) && (!data.guardianEmail || data.guardianEmail.trim() === "")) {
        return false;
      }
      return true;
    },
    {
      message: "El correo del tutor es obligatorio para menores de 14 años",
      path: ["guardianEmail"]
    }
  );

// Calcula si la fecha de nacimiento corresponde a un menor de edad (< 14 años)
function checkIsMinor(birthDateStr: string, minAge = 14): boolean {
  if (!birthDateStr) return false;
  const birth = new Date(birthDateStr);
  if (isNaN(birth.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age < minAge;
}

export default function MemberForm({ onClose, onSuccess }: MemberFormProps) {
  const [state, formAction, isPending] = useActionState(createMember, {});
  const [birthDate, setBirthDate] = useState("");
  const [clientErrors, setClientErrors] = useState<Record<string, string[]>>({});
  const isMinorAthlete = checkIsMinor(birthDate);

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const data = {
      firstName: (formData.get("firstName") as string) || "",
      lastName: (formData.get("lastName") as string) || "",
      birthDate: (formData.get("birthDate") as string) || undefined,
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
    birthDate: clientErrors.birthDate ?? state.errors?.birthDate,
    guardianEmail: clientErrors.guardianEmail ?? state.errors?.guardianEmail,
    form: state.errors?.form
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-end p-4 bg-main-black/20 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-md h-full bg-white rounded-[3rem] shadow-2xl border border-pink-50 flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-500">
        <header className="p-8 border-b border-pink-50 flex justify-between items-center">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-main-black tracking-tight">Nueva Patinadora</h2>
            <p className="text-xs font-bold text-primary uppercase tracking-widest">
              Añadir al registro del club
            </p>
          </div>
          <button
            aria-label="Cerrar modal"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-main-gray hover:text-rose-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <form action={formAction} onSubmit={handleSubmit} className="flex-grow p-8 space-y-6 overflow-y-auto">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-main-gray uppercase tracking-widest ml-1">
              Nombre
            </label>
            <input
              name="firstName"
              type="text"
              placeholder="Ej. Martina"
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium"
            />
            {errors.firstName && (
              <p className="text-[10px] font-bold text-rose-500 ml-1">
                {errors.firstName[0]}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-main-gray uppercase tracking-widest ml-1">
              Apellido
            </label>
            <input
              name="lastName"
              type="text"
              placeholder="Ej. González"
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium"
            />
            {errors.lastName && (
              <p className="text-[10px] font-bold text-rose-500 ml-1">{errors.lastName[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-main-gray uppercase tracking-widest ml-1">
              Fecha de Nacimiento
            </label>
            <input
              title="Fecha de Nacimiento"
              name="birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium"
            />
            {errors.birthDate && (
              <p className="text-[10px] font-bold text-rose-500 ml-1">
                {errors.birthDate[0]}
              </p>
            )}
          </div>

          {isMinorAthlete && (
            <div className="space-y-2 animate-in fade-in duration-300">
              <label className="text-[10px] font-black text-main-gray uppercase tracking-widest ml-1">
                Correo del Tutor / Representante (Menor de 14 años)
              </label>
              <input
                name="guardianEmail"
                type="email"
                placeholder="Ej. tutor@correo.com"
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium"
              />
              {errors.guardianEmail && (
                <p className="text-[10px] font-bold text-rose-500 ml-1">
                  {errors.guardianEmail[0]}
                </p>
              )}
            </div>
          )}

          {errors.form && (
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 text-rose-600 text-xs font-bold">
              {errors.form[0]}
            </div>
          )}
        </form>

        <footer className="p-8 bg-pink-50/30 border-t border-pink-50">
          <button
            type="submit"
            disabled={isPending}
            onClick={(e) => {
              const form = e.currentTarget.closest("div")?.querySelector("form");
              if (form) form.requestSubmit();
            }}
            className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
          >
            {isPending ? "GUARDANDO..." : "GUARDAR PATINADORA"}
          </button>
        </footer>
      </div>
    </div>
  );
}
