import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireRole } from "../../lib/permissions";
import { getPlanUsage, type PlanUsageStats } from "../../lib/plan-guard";
import { formatLimit } from "../../lib/plans";
import MotionWrapper from "../../components/ui/MotionWrapper";
import { UserPlus, Calendar, Crown } from "lucide-react";

export const dynamic = "force-dynamic";

const STATS = [
  { label: "Deportistas", value: "48", trend: "+3 este mes", brandKey: "primary" },
  { label: "Clases Hoy", value: "4", trend: "Próxima 16:00", brandKey: "secondary" },
  { label: "Asistencia", value: "92%", trend: "Excelente", color: "text-blue-500" },
  { label: "Pendientes", value: "2", trend: "Revisar", color: "text-rose-500" },
];

const MILESTONES = [
  { title: "Gala de Verano", date: "15 Dic", type: "Evento" },
  { title: "Examen Nivel 2", date: "20 Dic", type: "Evaluación" },
  { title: "Cierre Año", date: "30 Dic", type: "Celebración" },
];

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

function StatsOverview() {
  return (
    <MotionWrapper>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {STATS.map((stat) => (
          <div key={stat.label} className="card p-6 bg-white rounded-3xl border border-slate-100 shadow-xs">
            <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest mb-2">
              {stat.label}
            </p>
            <h3
              className={`text-3xl font-black leading-none mb-2 ${stat.color ?? ""}`}
              style={{
                color:
                  stat.brandKey === "primary"
                    ? "var(--brand-primary)"
                    : stat.brandKey === "secondary"
                    ? "var(--brand-secondary)"
                    : undefined
              }}
            >
              {stat.value}
            </h3>
            <p className="text-xs font-bold text-[#0F172A]">{stat.trend}</p>
          </div>
        ))}
      </div>
    </MotionWrapper>
  );
}

interface ActivityItem {
  id: string;
  reason: string;
  points: number;
  member?: { firstName: string; lastName: string } | null;
}

function RecentActivityCard({ activity }: { activity: ActivityItem[] }) {
  return (
    <MotionWrapper delay={0.2} className="lg:col-span-2 flex">
      <div className="card p-6 bg-white rounded-3xl border border-slate-100 shadow-xs flex-1 flex flex-col min-h-[340px]">
        <h3 className="font-black text-[#0F172A] text-xl mb-4">Actividad Reciente</h3>
        {activity.length === 0 ? (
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
        ) : (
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
        )}
      </div>
    </MotionWrapper>
  );
}

function MilestonesCard() {
  return (
    <MotionWrapper delay={0.3} className="flex">
      <div className="card p-6 bg-white rounded-3xl border border-slate-100 shadow-xs flex-1 flex flex-col min-h-[340px]">
        <h3 className="font-black text-[#0F172A] text-xl mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-slate-400" />
          Próximos Hitos
        </h3>
        <div className="flex flex-col gap-3">
          {MILESTONES.map((h) => (
            <div
              key={h.title}
              className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/60 border border-slate-100 transition-transform hover:-translate-y-0.5"
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex flex-col items-center justify-center shadow-xs">
                <span className="text-[10px] font-black uppercase leading-none mb-1" style={{ color: "var(--brand-primary)" }}>
                  {h.date.split(" ")[1]}
                </span>
                <span className="text-sm font-black text-[#0F172A] leading-none">
                  {h.date.split(" ")[0]}
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F172A]">{h.title}</p>
                <p className="text-[10px] font-bold uppercase mt-0.5" style={{ color: "var(--brand-primary)" }}>
                  {h.type}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MotionWrapper>
  );
}

async function fetchRecentActivity(tenantId: string) {
  return prisma.pointLog.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { member: { select: { firstName: true, lastName: true } } },
  });
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["OWNER", "ADMIN", "COACH"], "/dashboard/profile");

  const [recentActivity, planStats] = await Promise.all([
    fetchRecentActivity(session!.user.tenantId),
    getPlanUsage(session!.user.tenantId),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PlanBanner stats={planStats} />
      <StatsOverview />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RecentActivityCard activity={recentActivity} />
        <MilestonesCard />
      </div>
    </div>
  );
}
