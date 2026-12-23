/**
 * /app/(dashboard)/profile/page.tsx
 *
 * Pantalla de perfil de la patinadora / coach / owner.
 */
import * as React from "react";
import { Suspense } from "react";
//import Link from "next/link";
import { UserCircle2 } from "lucide-react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { getMemberProfile } from "../../actions/profile-actions";
import ProfileLevelCard from "../../../components/profile/ProfileLevelCard";
import ProfileScoreCard from "../../../components/profile/ProfileScoreCard";
import ProfileProgress from "../../../components/profile/ProfileProgress";
import ProfileStreakCard from "../../../components/profile/ProfileStreakCard";
import AttendanceCard, { AttendanceSkeleton } from "../../../components/profile/AttendanceCard";
import ProfileBadges, { BadgesSkeleton } from "../../../components/profile/ProfileBadges";
import ProgressTimeline, { TimelineSkeleton } from "./ProgressTimeline";
import AvatarUploader from "../../../components/profile/AvatarUploader";
import FrameSelector from "../../../components/profile/FrameSelector";
import CoachProfileView from "./CoachProfileView";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    if (session?.user?.isSuperAdmin) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900 max-w-xl mx-auto my-8">
          Super Admin no tiene tenant asignado. Esta sección requiere un club.
        </div>
      );
    }
    redirect("/auth/login?callbackUrl=/dashboard/profile");
  }

  // Si es OWNER, redirigir al perfil institucional del club
  if (session.user.role === "OWNER") {
    redirect("/dashboard/settings/profile");
  }

  const result = await getMemberProfile();
  if (!result?.success) {
    return (
      <div className="p-8 text-center text-red-500 font-bold bg-red-50 rounded-4xl border border-red-100">
        Error al cargar los datos del perfil. Por favor, intente de nuevo.
      </div>
    );
  }

  const data = result.data;
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 px-8">
        <div className="w-24 h-24 rounded-full bg-brand-primary/10 flex items-center justify-center">
          <UserCircle2 className="w-12 h-12 text-brand-primary/60" />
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
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 md:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <AvatarUploader
            currentAvatarUrl={member.avatarUrl}
            memberName={fullName}
            memberId={member.id}
            frameKey={member.equippedFrame?.styleKey}
          />

          {/* Nombre, apodo y rol */}
          <div className="flex-1 space-y-1.5 text-center sm:text-left">
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              {fullName}
            </h1>

            {member.displayName && (
              <p className="text-sm text-slate-500 italic">"{member.displayName}"</p>
            )}

            <div className="flex flex-wrap gap-2 items-center justify-center sm:justify-start pt-1">
              {activeTitle && (
                <span className="px-3 py-1 rounded-full bg-amber-400 text-white text-[10px] font-black uppercase tracking-widest shadow-xs">
                  {activeTitle}
                </span>
              )}
              <span
                className="px-3 py-1 rounded-full bg-slate-50 text-[10px] font-black uppercase tracking-widest border border-slate-100"
                style={{ color: "var(--brand-primary)" }}
              >
                Deportista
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
          <Suspense fallback={<AttendanceSkeleton />}>
            <AttendanceCard memberId={member.id} />
          </Suspense>
          <ProfileScoreCard score={totalScore} />
          <ProfileProgress items={member.progress} />
        </div>

        {/* Columna derecha: Badges + Timeline de progreso */}
        <div className="lg:col-span-2 space-y-6">
          <Suspense fallback={null}>
            <FrameSelector />
          </Suspense>
          <Suspense fallback={<BadgesSkeleton />}>
            <ProfileBadges memberId={member.id} tenantId={session.user.tenantId} />
          </Suspense>
          <Suspense fallback={<TimelineSkeleton />}>
            <ProgressTimeline events={data.recentActivity} />
          </Suspense>
        </div>
      </div>

      {/*<div className="text-right">
        <Link
          href="/dashboard/settings/security"
          className="text-xs font-bold underline"
          style={{ color: "var(--brand-primary)" }}
        >
          Cambiar contraseña →
        </Link>
      </div>*/}
    </div>
  );
}
