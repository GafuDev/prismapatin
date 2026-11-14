"use client";

import * as React from "react";
import type { PlanUsageStats } from "../../lib/plan-guard";
import { formatLimit } from "../../lib/plans";
import { Crown, Users, Target, Calendar, Link2, TrendingUp } from "lucide-react";

interface PlanUsageCardProps {
  stats: PlanUsageStats;
}

const PLAN_LABELS: Record<string, string> = {
  BASIC: "Básico",
  PREMIUM: "Premium",
  ULTRA: "Ultra",
  FEDERATED: "Federado",
};

const PLAN_COLORS: Record<string, string> = {
  BASIC: "bg-slate-100 text-slate-700 border-slate-200",
  PREMIUM: "bg-blue-100 text-blue-700 border-blue-200",
  ULTRA: "bg-purple-100 text-purple-700 border-purple-200",
  FEDERATED: "bg-amber-100 text-amber-700 border-amber-200",
};

interface UsageRowData {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  used: number;
  limit: number;
}

function UsageRow({ row }: { row: UsageRowData }) {
  const Icon = row.icon;
  const isUnlimited = row.limit === Infinity;
  const isAtLimit = !isUnlimited && row.limit > 0 && row.used >= row.limit;
  const pct = isUnlimited ? 100 : row.limit === 0 ? 0 : Math.min(100, (row.used / row.limit) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-slate-600 font-bold">
          <Icon className="w-3.5 h-3.5" />
          {row.label}
        </div>
        <span className={`font-black ${isAtLimit ? "text-rose-600" : "text-slate-700"}`}>
          {row.used} / {formatLimit(row.limit)}
        </span>
      </div>
      {!isUnlimited && row.limit > 0 && (
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${isAtLimit ? "bg-rose-500" : "bg-[var(--brand-primary)]"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default function PlanUsageCard({ stats }: PlanUsageCardProps) {
  const { plan, limits, usage } = stats;

  const rows: UsageRowData[] = [
    { icon: Users, label: "Deportistas", used: usage.members, limit: limits.maxMembers },
    { icon: Target, label: "Misiones diarias", used: usage.dailyMissions, limit: limits.maxDailyMissions },
    { icon: Target, label: "Misiones semanales", used: usage.weeklyMissions, limit: limits.maxWeeklyMissions },
    { icon: Calendar, label: "Temporadas", used: usage.seasons, limit: limits.maxSeasons },
    { icon: Link2, label: "Enlaces externos", used: usage.externalLinks, limit: limits.allowsExternalLinks ? Infinity : 0 },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Crown className="w-5 h-5 text-[var(--brand-primary)]" />
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Mi Plan</h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-black border ${PLAN_COLORS[plan] ?? PLAN_COLORS.BASIC}`}>
          {PLAN_LABELS[plan] ?? plan}
        </span>
      </div>

      <div className="p-6 space-y-3">
        {rows.map((row) => (
          <UsageRow key={row.label} row={row} />
        ))}

        <div className="pt-3 border-t border-slate-50 space-y-1 text-xs text-slate-500">
          <div className="flex justify-between">
            <span>Precio mensual</span>
            <span className="font-bold">${limits.priceCLP.toLocaleString("es-CL")} CLP</span>
          </div>
          <div className="flex justify-between">
            <span>Métricas avanzadas</span>
            <span className={limits.allowsAdvancedMetrics ? "text-green-600 font-bold" : "text-slate-400"}>
              {limits.allowsAdvancedMetrics ? "Incluidas" : "No incluidas"}
            </span>
          </div>
        </div>
      </div>

      {plan !== "FEDERATED" && (
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <p className="text-xs text-slate-600">
            <TrendingUp className="w-3.5 h-3.5 inline mr-1" />
            ¿Necesitas más? <span className="font-bold">Contacta a Prisma Patín para actualizar tu plan.</span>
          </p>
        </div>
      )}
    </div>
  );
}
