import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireRole } from "../../lib/permissions";
import { getPlanUsage, type PlanUsageStats } from "../../lib/plan-guard";
import { formatLimit } from "../../lib/plans";
import PlanCounters from "../../components/dashboard/PlanCounters";
import MotionWrapper from "../../components/ui/MotionWrapper";
import { UserPlus, Calendar, Crown } from "lucide-react";

export const dynamic = "force-dynamic";

function PlanBanner({ stats }: { stats: PlanUsageStats }) {
  if (stats.plan === "FEDERATED") return null;
  const memberLimit = stats.limits.maxMembers;
  const isAtLimit = stats.usage.members >= memberLimit;

  return (
    <div
      className={`rounded-2xl border p-4 flex items-center justify-between ${
        isAtLimit ? "bg-rose-50 border-rose-200" : "bg-white border-slate-100"
      }`}
    >
      <div className="flex items-center gap-3">
        <Crown
          className={`w-5 h-5 ${
            isAtLimit ? "text-rose-600" : "text-[var(--brand-primary)]"
          }`}
        />
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-slate-500">
            Plan {stats.plan}
          </p>
          <p
            className={`text-sm font-bold ${
              isAtLimit ? "text-rose-600" : "text-slate-700"
            }`}
          >
            {stats.usage.members} / {formatLimit(memberLimit)} deportistas ·{" "}
            {stats.usage.dailyMissions} /{" "}
            {formatLimit(stats.limits.maxDailyMissions)} misiones diarias
          </p>
        </div>
      </div>
      {isAtLimit && (
        <Link
          href="/dashboard/settings/profile"
          className="text-xs font-bold px-3 py-1.5 rounded-full bg-rose-600 text-white hover:bg-rose-700"
        >
          Ver mi plan
        </Link>
      )}
    </div>
  );
}

interface ActivityItem {
  id: string;
  reason: string;
  points: number;
  member?: { firstName: string; lastName: string } | null;
}

function EmptyActivity() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50 space-y-3">
      <p className="text-3xl">🏁</p>
      <div className="space-y-1">
        <p className="text-sm font-bold text-slate-700">Sin actividad reciente</p>
        <p className="text-xs text-slate-400 max-w-xs">
          Aún no hay actividad registrada. ¡Invita a las deportistas a interactuar para ver su progreso aquí!
        </p>
      </div>
      <Link
        href="/dashboard/members"
        className="mt-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-90 transition-opacity flex items-center gap-1.5 min-h-11"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <UserPlus className="w-4 h-4" />
        Invitar miembros
      </Link>
    </div>
  );
}

function RecentActivityList({ activity }: { activity: ActivityItem[] }) {
  return (
    <ul className="divide-y divide-slate-100 overflow-y-auto">
      {activity.map((log) => (
        <li key={log.id} className="py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-800">
              {log.member?.firstName} {log.member?.lastName}
            </p>
            <p className="text-xs text-slate-400">{log.reason}</p>
          </div>
          <span className="text-sm font-black whitespace-nowrap" style={{ color: "var(--brand-primary)" }}>
            +{log.points} XP
          </span>
        </li>
      ))}
    </ul>
  );
}

function EmptyActivity() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50 space-y-3">
      <p className="text-3xl">🏁</p>
      <div className="space-y-1">
        <p className="text-sm font-bold text-slate-700">Sin actividad reciente</p>
        <p className="text-xs text-slate-400 max-w-xs">
          Aún no hay actividad registrada. ¡Invita a las deportistas a interactuar para ver su progreso aquí!
        </p>
      </div>
      <Link
        href="/dashboard/members"
        className="mt-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs hover:opacity-90 transition-opacity flex items-center gap-1.5 min-h-[44px]"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <UserPlus className="w-4 h-4" />
        Invitar miembros
      </Link>
    </div>
  );
}

function RecentActivityList({ activity }: { activity: ActivityItem[] }) {
  return (
    <ul className="divide-y divide-slate-100 overflow-y-auto">
      {activity.map((log) => (
        <li key={log.id} className="py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-800">
              {log.member?.firstName} {log.member?.lastName}
            </p>
            <p className="text-xs text-slate-400">{log.reason}</p>
          </div>
          <span className="text-sm font-black whitespace-nowrap" style={{ color: "var(--brand-primary)" }}>
            +{log.points} XP
          </span>
        </li>
      ))}
    </ul>
  );
}

function RecentActivityCard({ activity }: { activity: ActivityItem[] }) {
  return (
    <MotionWrapper delay={0.2} className="lg:col-span-2 flex">
      <div className="card p-6 bg-white rounded-3xl border border-slate-100 shadow-xs flex-1 flex flex-col min-h-85">
        <h3 className="font-black text-[#0F172A] text-xl mb-4">Actividad Reciente</h3>
        {activity.length === 0 ? <EmptyActivity /> : <RecentActivityList activity={activity} />}
      </div>
    </MotionWrapper>
  );
}

interface NextSeasonItem {
  id: string;
  name: string;
  endsAt: Date;
}

interface TopMissionItem {
  id: string;
  name: string;
  type: string;
  xpReward: number;
}

function EmptyMilestones() {
  return (
    <div className="text-center py-8 space-y-2">
      <p className="text-3xl">📅</p>
      <p className="text-sm font-bold text-slate-500">Sin eventos próximos</p>
      <p className="text-xs text-slate-400">
        Pide a tu coach que cree una temporada o misión.
      </p>
    </div>
  );
}

function MilestonesCard({
  nextSeason,
  topMissions,
}: {
  nextSeason: NextSeasonItem | null;
  topMissions: TopMissionItem[];
}) {
  const hasItems = Boolean(nextSeason || topMissions.length > 0);
  const remainingDays = nextSeason
    ? Math.max(0, Math.ceil((nextSeason.endsAt.getTime() - Date.now()) / 86400000))
    : 0;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col">
      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
        <Calendar className="w-4 h-4" />
        Próximos hitos
      </h3>

      {!hasItems ? (
        <EmptyMilestones />
      ) : (
        <ul className="space-y-2">
          {nextSeason && (
            <li className="p-3 rounded-xl bg-[var(--brand-primary)]/5 border border-[var(--brand-primary)]/20">
              <p className="text-[10px] font-black uppercase tracking-wider text-[var(--brand-primary)]">
                Temporada
              </p>
              <p className="text-sm font-bold text-slate-800">{nextSeason.name}</p>
              <p className="text-xs text-slate-500" suppressHydrationWarning>
                Termina en {remainingDays} días
              </p>
            </li>
          )}
          {topMissions.map((m) => (
            <li key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Misión {m.type}
                  </p>
                  <p className="text-sm font-bold text-slate-800">{m.name}</p>
                </div>
                <span className="text-xs font-black text-[var(--brand-primary)]">
                  +{m.xpReward} XP
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function fetchDashboardData(tenantId: string) {
  return Promise.all([
    prisma.pointLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { member: { select: { firstName: true, lastName: true } } },
    }),
    getPlanUsage(tenantId),
    prisma.season.findFirst({
      where: { tenantId, endsAt: { gte: new Date() } },
      orderBy: { endsAt: "asc" },
      select: { id: true, name: true, endsAt: true },
    }),
    prisma.mission.findMany({
      where: { tenantId, isActive: true },
      orderBy: { xpReward: "desc" },
      take: 3,
      select: { id: true, name: true, type: true, xpReward: true },
    }),
  ]);
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["OWNER", "ADMIN", "COACH"], "/dashboard/profile");

  const [recentActivity, planStats, nextSeason, topMissions] = await fetchDashboardData(
    session!.user.tenantId
  );

  return (
    <div className="flex flex-col gap-8">
      <PlanBanner stats={planStats} />
      <PlanCounters stats={planStats} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RecentActivityCard activity={recentActivity} />
        <MilestonesCard nextSeason={nextSeason} topMissions={topMissions} />
      </div>
    </div>
  );
}
