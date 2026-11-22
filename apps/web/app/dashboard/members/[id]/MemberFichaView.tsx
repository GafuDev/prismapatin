"use client";

import * as React from "react";
import { useState } from "react";
import { User, Award, TrendingUp, History, Save } from "lucide-react";
import AvatarUploader from "../../../../components/profile/AvatarUploader";
import ProfileLevelCard from "../../../../components/profile/ProfileLevelCard";
import ProfileStreakCard from "../../../../components/profile/ProfileStreakCard";
import ProfileScoreCard from "../../../../components/profile/ProfileScoreCard";
import { updateMemberAction } from "../../../actions/member-profile-actions";
import { toastSuccess, toastError } from "../../../../lib/confirm";
import type { Role } from "@repo/types";

interface MemberData {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string | null;
  email: string | null;
  phone: string | null;
  bio: string | null;
  level: number;
  avatarUrl: string | null;
  birthDate: Date | null;
  userId: string | null;
  tenantId: string;
  user: { email: string } | null;
  badges: Array<{ badge: { id: string; name: string; description: string | null; icon: string } }>;
  titles: Array<{ isActive: boolean; title: { name: string } }>;
  progress: Array<{ id: string; score: number; skill: { id: string; name: string; level: number } }>;
  pointLogs: Array<{ id: string; points: number; reason: string; createdAt: Date; coach?: { name: string } | null }>;
  equippedFrame?: { styleKey: string } | null;
}

function BadgesGrid({ badges }: { badges: MemberData["badges"] }) {
  if (!badges?.length) {
    return (
      <div className="py-12 text-center space-y-2">
        <p className="text-4xl">🎖️</p>
        <p className="text-sm font-bold text-slate-400">¡Tus primeras insignias te esperan!</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
      {badges.map((mb) => (
        <div key={mb.badge.id} className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm" title={mb.badge.description ?? mb.badge.name}>
          <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-3xl">{mb.badge.icon}</div>
          <span className="text-[10px] font-black text-slate-500 uppercase text-center leading-tight">{mb.badge.name}</span>
        </div>
      ))}
    </div>
  );
}

function ProgressList({ items }: { items: MemberData["progress"] }) {
  if (!items?.length) {
    return (
      <div className="py-12 text-center space-y-2">
        <p className="text-4xl">⛸️</p>
        <p className="text-sm font-bold text-slate-400">Aún sin habilidades registradas.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {items.map(({ id, skill, score }) => (
        <div key={id} className="space-y-1.5">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-[9px] font-black text-brand-secondary uppercase mr-2">N{skill.level}</span>
              <span className="text-sm font-bold text-slate-700">{skill.name}</span>
            </div>
            <span className="text-sm font-black text-brand-primary">{score}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-700" style={{ width: `${score}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const TABS = [
  { id: "perfil", label: "Perfil", icon: User },
  { id: "gamificacion", label: "Gamificación", icon: Award },
  { id: "progreso", label: "Progreso", icon: TrendingUp },
  { id: "historial", label: "Historial", icon: History },
] as const;

export default function MemberFichaView({
  member,
  currentUserRole,
  totalScore,
  currentStreak,
}: {
  member: MemberData;
  currentUserRole: Role;
  totalScore: number;
  currentStreak: number;
}) {
  const [activeTab, setActiveTab] = useState<"perfil" | "gamificacion" | "progreso" | "historial">("perfil");
  const [isPending, setIsPending] = useState(false);
  const [firstName, setFirstName] = useState(member.firstName);
  const [lastName, setLastName] = useState(member.lastName);
  const [displayName, setDisplayName] = useState(member.displayName || "");
  const [phone, setPhone] = useState(member.phone || "");
  const [bio, setBio] = useState(member.bio || "");
  const [level, setLevel] = useState(member.level || 1);

  const isNameReadonly = currentUserRole === "MEMBER" || (currentUserRole === "COACH" && Boolean(member.userId));
  const isLevelReadonly = currentUserRole === "MEMBER";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    try {
      const res = await updateMemberAction(member.id, {
        firstName: isNameReadonly ? undefined : firstName,
        lastName: isNameReadonly ? undefined : lastName,
        displayName, phone, bio, level: isLevelReadonly ? undefined : Number(level),
      });
      if (res.success) await toastSuccess("Ficha actualizada con éxito");
      else await toastError(res.error || "No se pudo actualizar la ficha");
    } catch {
      await toastError("Error inesperado al guardar ficha");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Ficha */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 flex flex-col md:flex-row items-center gap-6">
        <AvatarUploader
          currentAvatarUrl={member.avatarUrl}
          memberName={`${member.firstName} ${member.lastName}`}
          memberId={member.id}
          frameKey={member.equippedFrame?.styleKey}
        />
        <div className="space-y-1.5 text-center md:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <h1 className="text-2xl font-black text-slate-900">{member.firstName} {member.lastName}</h1>
            {member.displayName && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200" style={{ color: "var(--brand-primary)" }}>
                "{member.displayName}"
              </span>
            )}
            <span className="text-xs font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
              Nivel {level}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            {member.user?.email || member.email || "Sin correo vinculado"} · {phone || "Sin teléfono"}
          </p>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap min-h-11"
              style={{
                borderColor: isActive ? "var(--brand-primary)" : "transparent",
                color: isActive ? "var(--brand-primary)" : "#64748B",
              }}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Perfil */}
      {activeTab === "perfil" && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800">Información de la Deportista</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Nombre {isNameReadonly && <span className="text-[10px] text-slate-400">(Solo lectura)</span>}</label>
              <input disabled={isNameReadonly} value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 disabled:bg-slate-50 disabled:text-slate-500 outline-none min-h-11" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Apellido {isNameReadonly && <span className="text-[10px] text-slate-400">(Solo lectura)</span>}</label>
              <input disabled={isNameReadonly} value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 disabled:bg-slate-50 disabled:text-slate-500 outline-none min-h-11" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Apodo / Cómo le gusta que le llamen</label>
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Ej. Sofi" className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none min-h-11" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Teléfono</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+56 9 1234 5678" className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none min-h-11" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Nivel {isLevelReadonly && <span className="text-[10px] text-slate-400">(Solo Coach/Admin)</span>}</label>
              <select disabled={isLevelReadonly} value={level} onChange={(e) => setLevel(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 disabled:bg-slate-50 outline-none bg-white min-h-11">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (<option key={lvl} value={lvl}>Nivel {lvl}</option>))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600">Biografía / Notas</label>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Notas de entrenamiento, objetivos del año..." className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none" />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={isPending} className="px-6 py-2.5 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer min-h-11" style={{ backgroundColor: "var(--brand-primary)" }}>
              <Save className="w-4 h-4" />
              {isPending ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Gamificación */}
      {activeTab === "gamificacion" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-6">
            <ProfileLevelCard xp={totalScore} />
            <ProfileStreakCard days={currentStreak} />
            <ProfileScoreCard score={totalScore} />
          </div>
          <div className="md:col-span-2">
            <BadgesGrid badges={member.badges ?? []} />
          </div>
        </div>
      )}

      {/* Tab 3: Progreso */}
      {activeTab === "progreso" && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-4">Habilidades Evaluadas</h2>
          <ProgressList items={member.progress} />
        </div>
      )}

      {/* Tab 4: Historial */}
      {activeTab === "historial" && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-800">Últimos Registros de Puntos (PointLog)</h2>
          {!member.pointLogs.length ? (
            <p className="text-sm text-slate-400 italic">No hay registros de puntos aún.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {member.pointLogs.map((log) => (
                <div key={log.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{log.reason}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleDateString()} {log.coach?.name ? `· Otorgado por ${log.coach.name}` : ""}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-50 text-xs font-black" style={{ color: "var(--brand-primary)" }}>
                    +{log.points} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
