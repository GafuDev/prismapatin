"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import AvatarUploader from "../profile/AvatarUploader";
import { updateMyAccountAction } from "../../app/actions/account-actions";
import { toastSuccess, toastError } from "../../lib/confirm";

interface MemberData {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
}

export interface AccountFormProps {
  member: MemberData;
}

function ReadOnlyNames({ firstName, lastName }: { firstName: string; lastName: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Nombre</label>
        <input
          type="text"
          value={firstName}
          disabled
          className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
        />
        <p className="text-[10px] text-slate-400 mt-1">Solo tu coach puede cambiarlo.</p>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Apellido</label>
        <input
          type="text"
          value={lastName}
          disabled
          className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
        />
      </div>
    </div>
  );
}

function ContactInputs({
  email,
  setEmail,
  phone,
  setPhone,
}: {
  email: string;
  setEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Email personal</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Teléfono</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+56912345678"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>
    </div>
  );
}

function BioInputs({
  displayName,
  setDisplayName,
  bio,
  setBio,
}: {
  displayName: string;
  setDisplayName: (val: string) => void;
  bio: string;
  setBio: (val: string) => void;
}) {
  return (
    <>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Apodo</label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={50}
          placeholder="Cómo te gusta que te llamen"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Bio corta</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={280}
          rows={3}
          placeholder="Cuéntanos algo sobre ti (máx. 280 caracteres)"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <p className="text-[10px] text-slate-400 mt-1">{bio.length}/280</p>
      </div>
    </>
  );
}

async function submitAccount(
  data: { displayName: string; bio: string; phone: string; email: string },
  router: ReturnType<typeof useRouter>
) {
  const res = await updateMyAccountAction({
    displayName: data.displayName.trim(),
    bio: data.bio.trim(),
    phone: data.phone.trim(),
    email: data.email.trim(),
  });
  if (res.success) {
    toastSuccess("Datos actualizados");
    router.refresh();
  } else {
    toastError("Error al guardar");
  }
}

function useAccountFormData(member: MemberData) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [displayName, setDisplayName] = useState(member.displayName ?? "");
  const [bio, setBio] = useState(member.bio ?? "");
  const [phone, setPhone] = useState(member.phone ?? "");
  const [email, setEmail] = useState(member.email ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      void submitAccount({ displayName, bio, phone, email }, router);
    });
  };

  return { displayName, setDisplayName, bio, setBio, phone, setPhone, email, setEmail, isPending, handleSubmit };
}

function FormBody({ member, form }: { member: MemberData; form: ReturnType<typeof useAccountFormData> }) {
  return (
    <form onSubmit={form.handleSubmit} className="space-y-4">
      <ReadOnlyNames firstName={member.firstName} lastName={member.lastName} />
      <BioInputs
        displayName={form.displayName}
        setDisplayName={form.setDisplayName}
        bio={form.bio}
        setBio={form.setBio}
      />
      <ContactInputs
        email={form.email}
        setEmail={form.setEmail}
        phone={form.phone}
        setPhone={form.setPhone}
      />
      <button
        type="submit"
        disabled={form.isPending}
        className="w-full md:w-auto px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 flex items-center justify-center gap-2"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <Save className="w-4 h-4" />
        {form.isPending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}

export default function AccountForm({ member }: AccountFormProps) {
  const form = useAccountFormData(member);
  return (
    <div className="space-y-6">
      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-base font-black text-slate-900 mb-4">Foto de perfil</h2>
        <AvatarUploader
          currentAvatarUrl={member.avatarUrl}
          memberName={`${member.firstName} ${member.lastName}`}
        />
      </section>
      <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-base font-black text-slate-900 mb-4">Mis datos</h2>
        <FormBody member={member} form={form} />
      </section>
    </div>
  );
}
