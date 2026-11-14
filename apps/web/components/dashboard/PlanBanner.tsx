import * as React from "react";
import Link from "next/link";
import { Crown } from "lucide-react";
import type { PlanUsageStats } from "../../lib/plan-guard";
import { formatLimit } from "../../lib/plans";

function FederatedBanner() {
  return (
    <div
      className="rounded-2xl p-4 flex items-center gap-3 border border-[var(--brand-primary)]/20"
      style={{
        background: `linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 10%, white), color-mix(in srgb, var(--brand-secondary) 10%, white))`,
      }}
    >
      <Crown className="w-5 h-5 text-[var(--brand-primary)]" />
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-slate-500">Plan FEDERATED</p>
        <p className="text-sm font-bold text-slate-700">Acceso completo · ilimitado</p>
      </div>
    </div>
  );
}

function BannerHeader({ plan, isAtLimit }: { plan: string; isAtLimit: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Crown className={`w-5 h-5 ${isAtLimit ? "text-rose-600" : "text-[var(--brand-primary)]"}`} />
        <p className="text-sm font-black text-slate-800">Plan {plan}</p>
      </div>
      <Link
        href="/dashboard/settings/subscription"
        className="text-xs font-bold px-3 py-1 rounded-full text-white"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        Ver plan
      </Link>
    </div>
  );
}

function StandardPlanBanner({ stats }: { stats: PlanUsageStats }) {
  const memberLimit = stats.limits.maxMembers;
  const isAtLimit = stats.usage.members >= memberLimit;
  const pct = Math.min(100, (stats.usage.members / memberLimit) * 100);
  const bgStyle = !isAtLimit
    ? {
        background: `linear-gradient(135deg, color-mix(in srgb, var(--brand-primary) 8%, white), color-mix(in srgb, var(--brand-secondary) 8%, white))`,
      }
    : undefined;

  return (
    <div
      className={`rounded-2xl p-4 space-y-2 border ${
        isAtLimit ? "bg-rose-50 border-rose-200" : "border-[var(--brand-primary)]/20"
      }`}
      style={bgStyle}
    >
      <BannerHeader plan={stats.plan} isAtLimit={isAtLimit} />
      <p className="text-xs font-bold text-slate-600">
        {stats.usage.members} / {formatLimit(memberLimit)} deportistas ·{" "}
        {stats.usage.dailyMissions} / {formatLimit(stats.limits.maxDailyMissions)} misiones diarias
      </p>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${isAtLimit ? "bg-rose-500" : "bg-[var(--brand-primary)]"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function PlanBanner({ stats }: { stats: PlanUsageStats }) {
  if (stats.plan === "FEDERATED") {
    return <FederatedBanner />;
  }
  return <StandardPlanBanner stats={stats} />;
}

export { PlanBanner };
