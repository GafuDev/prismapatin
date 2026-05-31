"use client";

import React, { useActionState, useEffect } from "react";
import { createMember } from "../../app/actions/member-actions";
import { X } from "lucide-react";

interface MemberFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function MemberForm({ onClose, onSuccess }: MemberFormProps) {
  const [state, formAction, isPending] = useActionState(createMember, {});

  useEffect(() => {
    if (state.success) {
      onSuccess();
    }
  }, [state.success, onSuccess]);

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

        <form action={formAction} className="flex-grow p-8 space-y-6 overflow-y-auto">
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
            {state.errors?.firstName && (
              <p className="text-[10px] font-bold text-rose-500 ml-1">
                {state.errors.firstName[0]}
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
            {state.errors?.lastName && (
              <p className="text-[10px] font-bold text-rose-500 ml-1">{state.errors.lastName[0]}</p>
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
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none text-sm font-medium"
            />
            {state.errors?.birthDate && (
              <p className="text-[10px] font-bold text-rose-500 ml-1">
                {state.errors.birthDate[0]}
              </p>
            )}
          </div>

          {state.errors?.form && (
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 text-rose-600 text-xs font-bold">
              {state.errors.form[0]}
            </div>
          )}
        </form>

        <footer className="p-8 bg-pink-50/30 border-t border-pink-50">
          <button
            type="submit"
            disabled={isPending}
            onClick={(e) => {
              // Trigger manual form submission if button is outside or needs custom handling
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
