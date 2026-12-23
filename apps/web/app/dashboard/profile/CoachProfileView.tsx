"use client";

import * as React from "react";
import { useState } from "react";
import { Save, UserCheck, Phone, BookOpen, Shield } from "lucide-react";
import AvatarUploader from "../../../components/profile/AvatarUploader";
/* TODO(v3.x): reactivar cambio de contraseña — ticket A1-password
import ChangePasswordForm from "./ChangePasswordForm";
*/
import { updateMemberAction } from "../../actions/member-profile-actions";
import { toastSuccess, toastError } from "../../../lib/confirm";

interface CoachMemberData {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string | null;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
  user: { email: string } | null;
  equippedFrame?: { styleKey: string } | null;
}

export default function CoachProfileView({ member }: { member: CoachMemberData }) {
  const [isPending, setIsPending] = useState(false);
  const [displayName, setDisplayName] = useState(member.displayName || "");
  const [phone, setPhone] = useState(member.phone || "");
  const [bio, setBio] = useState(member.bio || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      const res = await updateMemberAction(member.id, {
        displayName,
        phone,
        bio
      });
      if (!res.success) {
        await toastError(res.error || "No se pudo actualizar el perfil");
      } else {
        await toastSuccess("Perfil de entrenador actualizado");
      }
    } catch {
      await toastError("Error inesperado al guardar");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Entrenador */}
      <div className="bg-white rounded-3xl border border-pink-50 shadow-sm p-6 flex flex-col md:flex-row items-center gap-6">
        <AvatarUploader
          currentAvatarUrl={member.avatarUrl}
          memberName={`${member.firstName} ${member.lastName}`}
          memberId={member.id}
          frameKey={member.equippedFrame?.styleKey}
        />
        <div className="space-y-2 text-center md:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <h1 className="text-2xl font-black text-slate-900">
              {member.firstName} {member.lastName}
            </h1>
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest border border-blue-100 flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Entrenador / Coach
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            {member.user?.email || "Sin correo vinculado"} · Nombre legal no modificable
          </p>
        </div>
      </div>

      {/* Formulario Entrenador */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-pink-50 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
          Datos de Entrenador
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Nombre (Solo lectura)</label>
            <input
              disabled
              value={member.firstName}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-medium outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Apellido (Solo lectura)</label>
            <input
              disabled
              value={member.lastName}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-medium outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
              Nombre Público / Apodo
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ej. Coach Carlos"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              Teléfono de Contacto
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+56 9 1234 5678"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            Biografía / Especialidad
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Especialista en saltos simples y dobles, danza obligatoria..."
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-brand-primary font-medium"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2.5 rounded-xl bg-brand-primary text-white font-bold text-sm shadow-md hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isPending ? "Guardando..." : "Guardar Perfil"}
          </button>
        </div>
      </form>

      {/* TODO(v3.x): reactivar cambio de contraseña — ticket A1-password
      <ChangePasswordForm />
      */}
    </div>
  );
}
