import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";
import { canAccessSettings } from "../../../../lib/permissions";
/* TODO(v3.x): reactivar cambio de contraseña — ticket A1-password
import ChangePasswordForm from "../../../../components/settings/ChangePasswordForm";
*/
import PushNotificationsCard from "../../../../components/settings/PushNotificationsCard";
import { Shield, KeyRound } from "lucide-react";

export const dynamic = "force-dynamic";

/* TODO(v3.x): reactivar cambio de contraseña — ticket A1-password
function PasswordSection() {
  return (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[var(--brand-primary)]/10 flex items-center justify-center">
          <Lock className="w-5 h-5 text-[var(--brand-primary)]" />
        </div>
        <div>
          <h2 className="text-base font-black text-slate-900">Cambio de Contraseña</h2>
          <p className="text-xs text-slate-500">Mínimo 8 caracteres, con mayúscula y número.</p>
        </div>
      </div>
      <ChangePasswordForm />
    </section>
  );
}
*/

function TwoFactorSection() {
  return (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Shield className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">Autenticación de Dos Factores (2FA)</h2>
            <p className="text-xs text-slate-500">Añade una capa extra de seguridad.</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider border border-amber-200">
          Próximamente
        </span>
      </div>
      <p className="text-sm text-slate-600">
        2FA estará disponible en las próximas semanas. Te notificaremos cuando puedas activarlo.
      </p>
    </section>
  );
}

function SessionsSection({ email, role }: { email?: string | null; role?: string | null }) {
  return (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center">
          <KeyRound className="w-5 h-5 text-slate-400" />
        </div>
        <div>
          <h2 className="text-base font-black text-slate-900">Sesiones Activas</h2>
          <p className="text-xs text-slate-500">Por seguridad, cierra sesión en dispositivos que ya no uses.</p>
        </div>
      </div>
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-800">Sesión actual</p>
          <p className="text-xs text-slate-500">{email} · {role}</p>
        </div>
        <span className="text-[10px] font-black uppercase tracking-wider text-green-600">Activa</span>
      </div>
    </section>
  );
}

export default async function SecurityPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  if (!canAccessSettings(session.user.role, "security")) {
    redirect("/dashboard/profile");
  }

  return (
    <div className="space-y-6">
      <PushNotificationsCard />
      {/* TODO(v3.x): reactivar cambio de contraseña — ticket A1-password
      <PasswordSection />
      */}
      <TwoFactorSection />
      <SessionsSection email={session.user.email} role={session.user.role} />
    </div>
  );
}
