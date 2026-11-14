import * as React from "react";
import type { PlanUsageStats } from "../../lib/plan-guard";
import { formatLimit } from "../../lib/plans";
import { Users, Target, Calendar, Link2, TrendingUp } from "lucide-react";

interface PlanCountersProps {
  stats: PlanUsageStats;
}

interface Counter {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  used: number;
  limit: number;
}

export function getColor(pct: number): { bg: string; bar: string; text: string } {
  if (pct >= 90) return { bg: "bg-rose-50 border-rose-200", bar: "bg-rose-500", text: "text-rose-700" };
  if (pct >= 70) return { bg: "bg-amber-50 border-amber-200", bar: "bg-amber-500", text: "text-amber-700" };
  return { bg: "bg-white border-slate-100", bar: "bg-[var(--brand-primary)]", text: "text-slate-800" };
}

function CounterCard({ counter }: { counter: Counter }) {
  const Icon = counter.icon;
  const isUnlimited = counter.limit === Infinity;
  const pct = isUnlimited ? 0 : counter.limit === 0 ? 100 : Math.min(100, (counter.used / counter.limit) * 100);
  const colors = getColor(pct);

  return (
    <div className={`rounded-2xl border p-4 space-y-2 ${colors.bg}`}>
      <div className="flex items-center gap-1.5">
        <Icon className={`w-3.5 h-3.5 ${colors.text}`} />
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {counter.label}
        </p>
      </div>
      <p className={`text-2xl font-black ${colors.text}`}>
        {counter.used}
        <span className="text-sm font-bold text-slate-400 ml-1">
          /{formatLimit(counter.limit)}
        </span>
      </p>
      {!isUnlimited && counter.limit > 0 && (
        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${colors.bar} transition-all`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default function PlanCounters({ stats }: PlanCountersProps) {
  const counters: Counter[] = [
    { label: "Deportistas", icon: Users, used: stats.usage.members, limit: stats.limits.maxMembers },
    { label: "Misiones diarias", icon: Target, used: stats.usage.dailyMissions, limit: stats.limits.maxDailyMissions },
    { label: "Misiones semanales", icon: TrendingUp, used: stats.usage.weeklyMissions, limit: stats.limits.maxWeeklyMissions },
    { label: "Temporadas", icon: Calendar, used: stats.usage.seasons, limit: stats.limits.maxSeasons },
    { label: "Enlaces externos", icon: Link2, used: stats.usage.externalLinks, limit: stats.limits.allowsExternalLinks ? Infinity : 0 },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {counters.map((c) => (
        <CounterCard key={c.label} counter={c} />
      ))}
    </div>
  );
}
