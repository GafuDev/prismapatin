"use client";

import React from "react";
import { X, Calendar, Mail, User, ShieldCheck } from "lucide-react";

interface MemberDetailProps {
  member: {
    id: string;
    firstName: string;
    lastName: string;
    birthDate: Date | null;
    user?: { email: string } | null;
    createdAt: Date;
    titles?: { isActive: boolean; title: { name: string } }[];
    badges?: { badge: { icon: string; name: string } }[];
  };
  onClose: () => void;
}

export default function MemberDetail({ member, onClose }: MemberDetailProps) {
  const age = member.birthDate
    ? new Date().getFullYear() - new Date(member.birthDate).getFullYear()
    : "N/A";

  const activeTitle = member.titles?.find((t) => t.isActive)?.title.name;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-main-black/20 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-white rounded-[3.5rem] shadow-2xl border border-pink-50 overflow-hidden animate-in zoom-in-95 duration-500">
        <div className="relative h-48 bg-linear-to-br from-primary via-primary to-secondary">
          <button
            aria-label="Cerrar modal"
            onClick={onClose}
            className="absolute top-8 right-8 w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="absolute -bottom-16 left-12 flex items-end gap-6">
            <div className="w-32 h-32 rounded-[2.5rem] bg-white border-8 border-white shadow-xl flex items-center justify-center text-primary font-black text-4xl">
              {member.firstName[0]}
              {member.lastName[0]}
            </div>
            <div className="pb-4 space-y-1">
              <h2 className="text-3xl font-black text-white drop-shadow-md">
                {member.firstName} {member.lastName}
              </h2>
              <div className="flex gap-2">
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest border border-white/30">
                  Deportista Base
                </span>
                {activeTitle && (
                  <span className="px-3 py-1 rounded-full bg-amber-400 text-white text-[10px] font-black uppercase tracking-widest border border-amber-300 shadow-sm">
                    {activeTitle}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-24 p-12 grid md:grid-cols-2 gap-10">
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-xs font-black text-primary uppercase tracking-[0.2em]">
                Insignias Obtenidas
              </h3>
              <div className="flex flex-wrap gap-3">
                {member.badges && member.badges.length > 0 ? (
                  member.badges.map((b, i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-2xl shadow-sm border border-pink-100"
                      title={b.badge.name}
                    >
                      {b.badge.icon}
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] font-bold text-main-gray italic">Sin insignias aún.</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-black text-primary uppercase tracking-[0.2em]">
                Información General
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-main-black">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-primary">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-main-gray uppercase tracking-widest leading-none">
                      Edad
                    </p>
                    <p className="font-bold">{age} años</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-main-black">
                  <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-primary">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-main-gray uppercase tracking-widest leading-none">
                      Nacimiento
                    </p>
                    <p className="font-bold" suppressHydrationWarning>
                      {member.birthDate
                        ? new Date(member.birthDate).toLocaleDateString()
                        : "No registrada"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-black text-primary uppercase tracking-[0.2em]">
                Contacto & Acceso
              </h3>
              <div className="flex items-center gap-4 text-main-black">
                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-secondary">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-main-gray uppercase tracking-widest leading-none">
                    Email
                  </p>
                  <p className="font-bold truncate max-w-45">
                    {member.user?.email || "Sin email"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 space-y-6">
            <h3 className="text-xs font-black text-main-black uppercase tracking-[0.2em] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Estado Operativo
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                <span className="text-xs font-bold text-main-gray">Fecha Registro</span>
                <span className="text-xs font-black text-main-black" suppressHydrationWarning>
                  {new Date(member.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                <span className="text-xs font-bold text-main-gray">Pagos al día</span>
                <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-md uppercase">
                  Sí
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-main-gray">ID Miembro</span>
                <span className="text-[10px] font-mono font-bold text-main-gray opacity-50">
                  PRISM-782
                </span>
              </div>
            </div>
            <button
              type="button"
              className="w-full py-4 bg-white border border-slate-200 rounded-2xl text-xs font-black text-main-black hover:bg-slate-100 transition-colors uppercase tracking-widest"
            >
              Imprimir Ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
