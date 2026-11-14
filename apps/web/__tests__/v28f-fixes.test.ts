/**
 * v28f-fixes.test.ts — Pruebas unitarias para V2.8F (Footer gradiente y PlanBanner).
 */
import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DashboardFooter from "../components/dashboard/DashboardFooter";
import PlanBanner from "../components/dashboard/PlanBanner";
import type { PlanUsageStats } from "../lib/plan-guard";
import { getPlanLimits } from "../lib/plans";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement("a", { href }, children),
}));

describe("V2.8F Visual Fixes", () => {
  it("1. DashboardFooter renderiza el gradiente con var(--brand-primary) y var(--brand-secondary)", () => {
    const html = renderToStaticMarkup(
      React.createElement(DashboardFooter, {
        tenantName: "Club Prisma",
        city: "Santiago",
        country: "CL",
        contactEmail: "contacto@prisma.cl",
      })
    );

    expect(html).toContain("var(--brand-primary");
    expect(html).toContain("var(--brand-secondary");
    expect(html).toContain("linear-gradient");
  });

  it("2. PlanBanner retorna estructura con 'Plan FEDERATED' para plan FEDERATED", () => {
    const stats: PlanUsageStats = {
      plan: "FEDERATED",
      limits: getPlanLimits("FEDERATED"),
      usage: {
        members: 12,
        dailyMissions: 2,
        weeklyMissions: 1,
        seasons: 1,
        externalLinks: 2,
      },
    };

    const html = renderToStaticMarkup(React.createElement(PlanBanner, { stats }));

    expect(html).toContain("Plan FEDERATED");
    expect(html).toContain("Acceso completo · ilimitado");
  });

  it("3. PlanBanner renderiza barra de progreso (<div className=\"h-1.5...\">)", () => {
    const stats: PlanUsageStats = {
      plan: "BASIC",
      limits: getPlanLimits("BASIC"),
      usage: {
        members: 5,
        dailyMissions: 2,
        weeklyMissions: 1,
        seasons: 1,
        externalLinks: 0,
      },
    };

    const html = renderToStaticMarkup(React.createElement(PlanBanner, { stats }));

    expect(html).toContain("h-1.5");
    expect(html).toContain("rounded-full");
    expect(html).toContain("5 / 10 deportistas");
  });
});
