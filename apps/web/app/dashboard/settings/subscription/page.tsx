import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";
import { canAccessSettings } from "../../../../lib/permissions";
import { getPlanUsage } from "../../../../lib/plan-guard";
import { PLAN_LIMITS, formatLimit } from "../../../../lib/plans";
import PlanUsageCard from "../../../../components/settings/PlanUsageCard";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

const PLANS = [
  { key: "BASIC", name: "Básico", price: PLAN_LIMITS.BASIC.priceCLP },
  { key: "PREMIUM", name: "Premium", price: PLAN_LIMITS.PREMIUM.priceCLP },
  { key: "ULTRA", name: "Ultra", price: PLAN_LIMITS.ULTRA.priceCLP },
  { key: "FEDERATED", name: "Federado", price: PLAN_LIMITS.FEDERATED.priceCLP },
] as const;

function TableRows() {
  return (
    <tbody className="divide-y divide-slate-50">
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Deportistas</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2">
            {formatLimit(PLAN_LIMITS[p.key].maxMembers)}
          </td>
        ))}
      </tr>
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Misiones diarias</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2">
            {formatLimit(PLAN_LIMITS[p.key].maxDailyMissions)}
          </td>
        ))}
      </tr>
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Misiones semanales</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2">
            {formatLimit(PLAN_LIMITS[p.key].maxWeeklyMissions)}
          </td>
        ))}
      </tr>
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Temporadas</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2">
            {formatLimit(PLAN_LIMITS[p.key].maxSeasons)}
          </td>
        ))}
      </tr>
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Enlaces externos</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2">
            {PLAN_LIMITS[p.key].allowsExternalLinks ? "✓" : "—"}
          </td>
        ))}
      </tr>
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Métricas avanzadas</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2">
            {PLAN_LIMITS[p.key].allowsAdvancedMetrics ? "✓" : "—"}
          </td>
        ))}
      </tr>
      <tr>
        <td className="py-2.5 pr-4 font-bold text-slate-600">Precio / mes</td>
        {PLANS.map((p) => (
          <td key={p.key} className="text-center py-2.5 px-2 font-black">
            ${p.price.toLocaleString("es-CL")}
          </td>
        ))}
      </tr>
    </tbody>
  );
}

function ComparisonTable({ currentPlan }: { currentPlan: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="text-left py-3 pr-4 font-bold text-slate-500">Característica</th>
            {PLANS.map((p) => (
              <th
                key={p.key}
                className={`text-center py-3 px-2 font-black ${
                  currentPlan === p.key ? "text-[var(--brand-primary)]" : "text-slate-700"
                }`}
              >
                {p.name}
                {currentPlan === p.key && (
                  <span className="block text-[9px] uppercase tracking-wider mt-0.5">Actual</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <TableRows />
      </table>
    </div>
  );
}

function ComparisonSection({ currentPlan }: { currentPlan: string }) {
  return (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
      <div>
        <h2 className="text-base font-black text-slate-900">Comparar planes</h2>
        <p className="text-xs text-slate-500 mt-1">
          El pago se gestiona por contacto directo. Pronto integraremos pasarela.
        </p>
      </div>

      <ComparisonTable currentPlan={currentPlan} />

      {currentPlan !== "FEDERATED" && (
        <a
          href="mailto:soporte@prismapatin.cl?subject=Quiero%20actualizar%20mi%20plan&body=Hola%2C%20tengo%20el%20plan%20y%20quiero%20mejorar%20a%20uno%20superior."
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white text-sm font-bold hover:opacity-90"
        >
          Solicitar upgrade
          <ExternalLink className="w-4 h-4" />
        </a>
      )}
    </section>
  );
}

export default async function SubscriptionPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  if (!canAccessSettings(session.user.role, "subscription")) {
    redirect("/dashboard/settings/account");
  }

  const stats = await getPlanUsage(session.user.tenantId);

  return (
    <div className="space-y-6">
      <PlanUsageCard stats={stats} />
      <ComparisonSection currentPlan={stats.plan} />
    </div>
  );
}
