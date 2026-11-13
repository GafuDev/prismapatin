/**
 * /app/(dashboard)/profile/page.tsx
 *
 * Pantalla de perfil de la patinadora / coach / owner.
 */
import * as React from "react";
import { Suspense } from "react";
import { UserCircle2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { getMemberProfile } from "../../actions/profile-actions";
import ProfileLevelCard from "../../../components/profile/ProfileLevelCard";
import ProfileScoreCard from "../../../components/profile/ProfileScoreCard";
import ProfileProgress from "../../../components/profile/ProfileProgress";
import ProfileStreakCard from "../../../components/profile/ProfileStreakCard";
import ProfileBadges, { BadgesSkeleton } from "../../../components/profile/ProfileBadges";
import ProgressTimeline, { TimelineSkeleton } from "./ProgressTimeline";
import AvatarUploader from "../../../components/profile/AvatarUploader";
import CoachProfileView from "./CoachProfileView";
import ChangePasswordForm from "./ChangePasswordForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/profile");
  }

  // Si es OWNER, redirigir al perfil institucional del club
  if (session.user.role === "OWNER") {
    redirect("/dashboard/settings/profile");
  }

  const result = await getMemberProfile();
  if (!result?.success) {
    return (
      <div className="p-8 text-center text-red-500 font-bold bg-red-50 rounded-[2rem] border border-red-100">
        Error al cargar los datos del perfil. Por favor, intente de nuevo.
      </div>
    );
  }

  const data = result.data;
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 px-8">
        <div className="w-24 h-24 rounded-full bg-pink-50 flex items-center justify-center">
          <UserCircle2 className="w-12 h-12 text-[#F472B6]/60" />
        </div>
        <h2 className="text-2xl font-black text-slate-800">Sin perfil vinculado</h2>
        <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
          Aún no tienes un perfil asociado a tu cuenta. Contacta a la administración para
          configurar tu cuenta.
        </p>
      </div>
    );
  }

  // Vista adaptada para Entrenador / Coach
  if (session.user.role === "COACH") {
    return <CoachProfileView member={data.member} />;
  }

  const { member, totalScore, activeTitle, currentStreak } = data;
  const fullName = `${member.firstName} ${member.lastName}`;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* ── HEADER DEL PERFIL ─────────────────────────────────────────── */}
      <div className="bg-white rounded-[2.5rem] border border-pink-50 shadow-sm p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <AvatarUploader
            currentAvatarUrl={member.avatarUrl}
            memberName={fullName}
            memberId={member.id}
          />

          {/* Nombre y título */}
          <div className="flex-1 space-y-1.5 text-center sm:text-left">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {fullName}
            </h1>

            <div className="flex flex-wrap gap-2 items-center justify-center sm:justify-start">
              {activeTitle && (
                <span className="px-3 py-1 rounded-full bg-amber-400 text-white text-[10px] font-black uppercase tracking-widest shadow-sm">
                  {activeTitle}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-pink-50 text-brand-primary text-[10px] font-black uppercase tracking-widest border border-pink-100">
                Patinadora
              </span>
            </div>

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

        {/* Columna derecha: Badges + Timeline de progreso */}
        <div className="lg:col-span-2 space-y-6">
          <Suspense fallback={<BadgesSkeleton />}>
            <ProfileBadges memberId={member.id} tenantId={session.user.tenantId} />
          </Suspense>
          <Suspense fallback={<TimelineSkeleton />}>
            <ProgressTimeline events={data.recentActivity} />
          </Suspense>
        </div>
      </div>

      {/* ── SEGURIDAD DE LA CUENTA ──────────────────────────────────────── */}
      <ChangePasswordForm />
    </div>
  );
}
