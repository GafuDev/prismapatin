"use client";

import * as React from "react";
import { signOut } from "next-auth/react";
import { confirmAction, toastError } from "../../lib/confirm";
import { clearPrivateSwCache } from "../../lib/sw-cache";

export function SuperAdminLogout() {
  const handleLogout = async () => {
    try {
      const ok = await confirmAction({
        title: "Cerrar sesión",
        text: "¿Salir del panel de super administración?",
        confirmButtonText: "Sí, salir",
        cancelButtonText: "Cancelar",
      });
      if (ok) {
        await clearPrivateSwCache();
        await signOut({ callbackUrl: "/" });
      }
    } catch {
      void toastError("No se pudo cerrar la sesión. Intenta nuevamente.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      aria-label="Cerrar sesión"
      className="rounded-full px-3 py-1.5 text-sm font-medium text-[#C084A0] transition hover:bg-[#C084A0]/10 cursor-pointer"
    >
      Cerrar sesión
    </button>
  );
}
