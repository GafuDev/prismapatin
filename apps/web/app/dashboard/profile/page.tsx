/**
 * /app/(dashboard)/profile/page.tsx
 *
 * Pantalla de perfil de la patinadora — la más importante del dashboard.
 */
import React, { Suspense } from "react";
import { UserCircle2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";

// Dinamico para que siempre traiga la data mas reciente
export const dynamic = "force-dynamic";

import { getMemberProfile } from "../../actions/profile-actions";
import ProfileLevelCard from "../../../components/profile/ProfileLevelCard";
import ProfileScoreCard from "../../../components/profile/ProfileScoreCard";
import ProfileProgress from "../../../components/profile/ProfileProgress";
import ProfileStreakCard from "../../../components/profile/ProfileStreakCard";
import ProfileBadges, { BadgesSkeleton } from "../../../components/profile/ProfileBadges";
import ProfileActivity, { ActivitySkeleton } from "../../../components/profile/ProfileActivity";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/profile");
  }

  // Cargamos el perfil del usuario logueado usando el Server Action refactorizado.
  const result = await getMemberProfile();

  if (!result?.success) {
    return (
      <div className="p-8 text-center text-red-500 font-bold bg-red-50 rounded-[2rem] border border-red-100">
        Error al cargar los datos del perfil. Por favor, intente de nuevo.
      </div>
    );
  }

  const data = result.data;

  // Estado: usuario sin perfil de patinadora vinculado
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 px-8">
        <div className="w-24 h-24 rounded-full bg-pink-50 flex items-center justify-center">
          <UserCircle2 className="w-12 h-12 text-[#F472B6]/60" />
        </div>
        <h2 className="text-2xl font-black text-slate-800">Sin perfil vinculado</h2>
        <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
          Aún no tienes un perfil de patinadora asociado a tu cuenta. Contacta a tu coach para
          comenzar a trackear tu progreso.
        </p>
      </div>
    );
  }

  const { member, totalScore, activeTitle, currentStreak } = data;

  // Iniciales para el avatar (usamos firstName y lastName)
  const initials = `${member.firstName[0]}${member.lastName[0]}`.toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* ── HEADER DEL PERFIL ─────────────────────────────────────────── */}
      <div className="bg-white rounded-[2.5rem] border border-pink-50 shadow-sm p-8">
        <div className="flex items-center gap-6">
          {/* Avatar circular con iniciales */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F472B6] to-[#A78BFA] flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-pink-200/60">
              {initials}
            </div>
            {/* Indicador de "online" / activo */}
            <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-white" />
          </div>

          {/* Nombre y título */}
          <div className="flex-1 space-y-1.5">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {member.firstName} {member.lastName}
            </h1>

            <div className="flex flex-wrap gap-2 items-center">
              {/* Título activo */}
              {activeTitle && (
                <span className="px-3 py-1 rounded-full bg-amber-400 text-white text-[10px] font-black uppercase tracking-widest shadow-sm">
                  {activeTitle}
                </span>
              )}
              {/* Rol estático de "Patinadora" */}
              <span className="px-3 py-1 rounded-full bg-pink-50 text-[#F472B6] text-[10px] font-black uppercase tracking-widest border border-pink-100">
                Patinadora
              </span>
            </div>

            {/* Email vinculado */}
            {member.user?.email && (
              <p className="text-xs text-slate-400 font-medium">{member.user.email}</p>
            )}
          </div>
        </div>
      </div>

      {/* ── GRID PRINCIPAL ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna izquierda: Score + Progreso técnico */}
        <div className="lg:col-span-1 space-y-6">
          <ProfileLevelCard xp={totalScore} />
          <ProfileStreakCard days={currentStreak} />
          <ProfileScoreCard score={totalScore} />
          <ProfileProgress items={member.progress} />
        </div>

        {/* Columna derecha: Badges + Actividad reciente con streaming Suspense */}
        <div className="lg:col-span-2 space-y-6">
          <Suspense fallback={<BadgesSkeleton />}>
            <ProfileBadges memberId={member.id} tenantId={session.user.tenantId} />
          </Suspense>
          <Suspense fallback={<ActivitySkeleton />}>
            <ProfileActivity memberId={member.id} tenantId={session.user.tenantId} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
