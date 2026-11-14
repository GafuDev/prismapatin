"use client";

import * as React from "react";
import { useState } from "react";
import { Lock, Check, KeyRound } from "lucide-react";
import { changePasswordAction } from "../../app/actions/member-profile-actions";
import { toastSuccess, toastError } from "../../lib/confirm";

function CollapsedPasswordCard({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="bg-white rounded-3xl border border-pink-50 p-6 flex justify-between items-center shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-[var(--brand-primary)]">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">Seguridad de la Cuenta</h3>
          <p className="text-xs text-slate-400">Actualiza tu contraseña de acceso</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--brand-primary)] bg-pink-50 hover:bg-pink-100 transition-colors cursor-pointer"
      >
        Cambiar Contraseña
      </button>
    </div>
  );
}

export default function ChangePasswordForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMsg(null);
    setIsOpen(false);
  };

  const handlePasswordSubmit = async () => {
    if (newPassword !== confirmPassword) {
      setErrorMsg("Las contraseñas no coinciden");
      return;
    }
    setIsPending(true);
    try {
      const res = await changePasswordAction({ currentPassword, newPassword, confirmPassword });
      if (!res.success) {
        setErrorMsg(res.error || "Error al cambiar la contraseña");
        await toastError(res.error || "No se pudo cambiar la contraseña");
      } else {
        await toastSuccess("Contraseña actualizada con éxito");
        resetForm();
      }
    } catch {
      setErrorMsg("Ocurrió un error inesperado");
      await toastError("Error inesperado al cambiar contraseña");
    } finally {
      setIsPending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    await handlePasswordSubmit();
  };

  if (!isOpen) {
    return <CollapsedPasswordCard onOpen={() => setIsOpen(true)} />;
  }

  return (
    <div className="bg-white rounded-3xl border border-pink-100 p-6 shadow-sm space-y-4">
      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[var(--brand-primary)]" />
          Cambiar Contraseña
        </h3>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs text-slate-400 hover:text-slate-600 font-bold"
        >
          Cancelar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-bold">
            {errorMsg}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-600">Contraseña Actual</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Nueva Contraseña</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
            />
            <p className="text-[10px] text-slate-400">Mínimo 8 caracteres, 1 mayúscula, 1 número</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Confirmar Nueva Contraseña</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none font-medium"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold shadow-sm hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            {isPending ? "Guardando..." : "Guardar Contraseña"}
          </button>
        </div>
      </form>
    </div>
  );
}
