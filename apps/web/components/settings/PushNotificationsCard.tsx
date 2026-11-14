"use client";

import * as React from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { usePushNotifications } from "../../lib/use-push-notifications";
import { toastSuccess, toastError } from "../../lib/confirm";

function UnsupportedCard() {
  return (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
      <p className="text-sm text-slate-500">Tu navegador no soporta notificaciones push.</p>
    </section>
  );
}

function BellIcon({ subscribed }: { subscribed: boolean }) {
  return (
    <div className="w-10 h-10 rounded-2xl bg-[var(--brand-primary)]/10 flex items-center justify-center">
      {subscribed ? (
        <Bell className="w-5 h-5 text-[var(--brand-primary)]" />
      ) : (
        <BellOff className="w-5 h-5 text-slate-400" />
      )}
    </div>
  );
}

async function togglePush(
  subscribed: boolean,
  subscribe: () => Promise<boolean>,
  unsubscribe: () => Promise<boolean>,
  permission: string
) {
  if (subscribed) {
    const ok = await unsubscribe();
    if (ok) await toastSuccess("Notificaciones desactivadas");
    else await toastError("Error al desactivar");
  } else {
    const ok = await subscribe();
    if (ok) await toastSuccess("¡Notificaciones activadas!");
    else if (permission === "denied") await toastError("Permiso denegado. Revisa configuración del navegador.");
    else await toastError("Error al activar notificaciones");
  }
}

export default function PushNotificationsCard() {
  const { permission, subscribed, loading, supported, subscribe, unsubscribe } = usePushNotifications();

  if (!supported) return <UnsupportedCard />;

  const handleToggle = () => togglePush(subscribed, subscribe, unsubscribe, permission);

  return (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BellIcon subscribed={subscribed} />
          <div>
            <h2 className="text-base font-black text-slate-900">Notificaciones Push</h2>
            <p className="text-xs text-slate-500">
              Recibe avisos al subir de nivel o desbloquear insignias.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          disabled={loading}
          className="px-4 py-2 rounded-xl text-xs font-bold text-white shrink-0 disabled:opacity-50 cursor-pointer"
          style={{ backgroundColor: subscribed ? "#64748B" : "var(--brand-primary)" }}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : subscribed ? "Desactivar" : "Activar"}
        </button>
      </div>
    </section>
  );
}
