import * as React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { requireSuperAdmin } from "../../../lib/permissions";
import {
  Building2,
  Users,
  Trophy,
  UserCheck,
  ArrowLeft,
  Award,
  CheckCircle2,
  TrendingUp,
  Activity
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SuperAdminMetricsPage() {
  const session = await getServerSession(authOptions);
  requireSuperAdmin(session);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalClubs,
    newClubs90d,
    totalUsers,
    newUsers30d,
    totalMembers,
    membersWithAvatar,
    membersWithBadges,
    membersWithMissions,
    todayPointsCount,
    monthPointsCount,
    points7dCount,
    postsCount,
    reactionsCount,
    totalPointsAgg,
    topClubs
  ] = await Promise.all([
    prisma.tenant.count(),
    prisma.tenant.count({ where: { createdAt: { gte: ninetyDaysAgo } } }),
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.member.count(),
    prisma.member.count({ where: { avatarUrl: { not: null } } }),
    prisma.memberBadge.groupBy({ by: ["memberId"] }).then((r) => r.length),
    prisma.memberMission.groupBy({ by: ["memberId"] }).then((r) => r.length),
    prisma.pointLog.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.pointLog.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.pointLog.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.achievementPost.count({ where: { deletedAt: null } }),
    prisma.reaction.count(),
    prisma.pointLog.aggregate({ _sum: { points: true } }),
    prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        primaryColor: true,
        _count: { select: { members: true, posts: true } }
      },
      orderBy: { members: { _count: "desc" } },
      take: 5
    })
  ]);

  const memberBase = totalMembers > 0 ? totalMembers : 1;
  const pctAvatar = Math.round((membersWithAvatar / memberBase) * 100);
  const pctBadges = Math.round((membersWithBadges / memberBase) * 100);
  const pctMissions = Math.round((membersWithMissions / memberBase) * 100);
  const retentionDauMau = monthPointsCount > 0 ? Math.round((todayPointsCount / monthPointsCount) * 100) : 0;
  const totalPoints = totalPointsAgg._sum.points ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href="/super-admin"
          className="p-2 rounded-xl text-[#6B7280] hover:text-[#1F2937] hover:bg-white border border-[#E5E0D8] transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-[#1F2937] tracking-tight">
            Métricas de la Plataforma
          </h1>
          <p className="text-sm text-[#6B7280]">
            Visión global de retención, crecimiento, actividad y adopción de producto.
          </p>
        </div>
      </div>

      {/* Retención & Crecimiento */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E0D8] p-5 rounded-3xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#6B7280]">
            <span className="text-xs font-bold uppercase tracking-wider">Clubes</span>
            <Building2 className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <p className="text-3xl font-black text-[#1F2937]">{totalClubs}</p>
          <p className="text-[11px] font-bold text-emerald-600">+{newClubs90d} últimos 90d</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] p-5 rounded-3xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#6B7280]">
            <span className="text-xs font-bold uppercase tracking-wider">Usuarios</span>
            <Users className="w-4 h-4 text-[#C084A0]" />
          </div>
          <p className="text-3xl font-black text-[#1F2937]">{totalUsers}</p>
          <p className="text-[11px] font-bold text-emerald-600">+{newUsers30d} últimos 30d</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] p-5 rounded-3xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#6B7280]">
            <span className="text-xs font-bold uppercase tracking-wider">Puntos Globales</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-black text-[#1F2937]">{totalPoints.toLocaleString("es-CL")}</p>
          <p className="text-[11px] font-bold text-[#6B7280]">XP acumulado</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] p-5 rounded-3xl shadow-xs space-y-2">
          <div className="flex items-center justify-between text-[#6B7280]">
            <span className="text-xs font-bold uppercase tracking-wider">Retención DAU/MAU</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-3xl font-black text-[#1F2937]">{retentionDauMau}%</p>
          <p className="text-[11px] font-bold text-[#6B7280]">Actividad diaria vs mes</p>
        </div>
      </div>

      {/* Adopción de Funcionalidades */}
      <div className="bg-white border border-[#E5E0D8] p-6 rounded-3xl shadow-xs space-y-4">
        <h2 className="text-base font-black text-[#1F2937] uppercase tracking-wider">
          Adopción de Funcionalidades
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8] space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-[#6B7280]">
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#7C3AED]" />
                Avatar Personalizado
              </span>
              <span className="font-black text-[#1F2937]">{pctAvatar}%</span>
            </div>
            <div className="w-full h-2 bg-[#E5E0D8] rounded-full overflow-hidden">
              <div style={{ width: `${pctAvatar}%` }} className="h-full bg-[#7C3AED] rounded-full" />
            </div>
            <p className="text-[11px] text-[#6B7280]">{membersWithAvatar} de {totalMembers} atletas</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8] space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-[#6B7280]">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#C084A0]" />
                Insignias / Badges
              </span>
              <span className="font-black text-[#1F2937]">{pctBadges}%</span>
            </div>
            <div className="w-full h-2 bg-[#E5E0D8] rounded-full overflow-hidden">
              <div style={{ width: `${pctBadges}%` }} className="h-full bg-[#C084A0] rounded-full" />
            </div>
            <p className="text-[11px] text-[#6B7280]">{membersWithBadges} atletas con insignias</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5E0D8] space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-[#6B7280]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Misiones Cumplidas
              </span>
              <span className="font-black text-[#1F2937]">{pctMissions}%</span>
            </div>
            <div className="w-full h-2 bg-[#E5E0D8] rounded-full overflow-hidden">
              <div style={{ width: `${pctMissions}%` }} className="h-full bg-emerald-500 rounded-full" />
            </div>
            <p className="text-[11px] text-[#6B7280]">{membersWithMissions} atletas con misiones</p>
          </div>
        </div>
      </div>

      {/* Actividad de Comunidad & Top Clubes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E0D8] p-6 rounded-3xl shadow-xs space-y-4">
          <h2 className="text-base font-black text-[#1F2937] uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#7C3AED]" />
            Actividad de Comunidad (7 días)
          </h2>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#FAF7F2] text-center">
              <p className="text-2xl font-black text-[#1F2937]">{points7dCount}</p>
              <p className="text-[11px] font-bold text-[#6B7280] mt-1">PointLogs 7d</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF7F2] text-center">
              <p className="text-2xl font-black text-[#1F2937]">{postsCount}</p>
              <p className="text-[11px] font-bold text-[#6B7280] mt-1">Posts en Muro</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF7F2] text-center">
              <p className="text-2xl font-black text-[#1F2937]">{reactionsCount}</p>
              <p className="text-[11px] font-bold text-[#6B7280] mt-1">Reacciones</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E5E0D8] p-6 rounded-3xl shadow-xs space-y-4">
          <h2 className="text-base font-black text-[#1F2937] uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#C084A0]" />
            Top Clubes por Engagement
          </h2>
          <div className="space-y-3">
            {topClubs.map((club, idx) => (
              <div key={club.id} className="flex justify-between items-center py-2 border-b border-[#FAF7F2]">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#FAF7F2] text-xs font-black text-[#6B7280] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1F2937]">{club.name}</p>
                    <p className="text-[10px] text-[#6B7280]">{club._count.members} miembros registrados</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#7C3AED] bg-purple-50 px-2.5 py-1 rounded-full">
                  {club._count.posts} logros
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
