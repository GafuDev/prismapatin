import * as React from "react";
import Link from "next/link";
import { prisma } from "@repo/db";
import { Building2, Users, Trophy, UserCheck, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SuperAdminMetricsPage() {
  const [tenantsCount, usersCount, membersCount, pointsAggregate, topTenants] =
    await Promise.all([
      prisma.tenant.count(),
      prisma.user.count(),
      prisma.member.count(),
      prisma.pointLog.aggregate({ _sum: { points: true } }),
      prisma.tenant.findMany({
        select: {
          id: true,
          name: true,
          primaryColor: true,
          _count: { select: { members: true } },
        },
        orderBy: { members: { _count: "desc" } },
        take: 5,
      }),
    ]);

  const totalPoints = pointsAggregate._sum.points ?? 0;
  const maxMembers = Math.max(...topTenants.map((t) => t._count.members), 1);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href="/super-admin"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Métricas Globales de la Plataforma
          </h2>
          <p className="text-sm text-slate-400">
            Estadísticas consolidadas de todos los tenants activos.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Clubes</span>
            <Building2 className="w-4 h-4 text-pink-400" />
          </div>
          <p className="text-3xl font-black text-white">{tenantsCount}</p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Cuentas</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-3xl font-black text-white">{usersCount}</p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Patinadoras</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-black text-white">{membersCount}</p>
        </div>

        <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Puntos Otorgados</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-black text-white">{totalPoints.toLocaleString("es-CL")}</p>
        </div>
      </div>

      <div className="bg-slate-900/70 border border-slate-800 p-8 rounded-2xl space-y-6">
        <div>
          <h3 className="text-lg font-black text-white">Top 5 Clubes por Cantidad de Atletas</h3>
          <p className="text-xs text-slate-400">Distribución de patinadoras registradas por club.</p>
        </div>

        <div className="space-y-4">
          {topTenants.map((t) => {
            const pct = Math.round((t._count.members / maxMembers) * 100);
            return (
              <div key={t.id} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-200">{t.name}</span>
                  <span className="text-slate-400">{t._count.members} atletas</span>
                </div>
                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${pct}%`,
                      backgroundColor: t.primaryColor || "#F472B6",
                    }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

