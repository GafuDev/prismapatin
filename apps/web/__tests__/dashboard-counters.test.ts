/**
 * dashboard-counters.test.ts — Pruebas unitarias para PlanCounters y semáforo de uso.
 */
import { describe, it, expect } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanCounters, { getColor } from "../components/dashboard/PlanCounters";
import type { PlanUsageStats } from "../lib/plan-guard";
import { getPlanLimits } from "../lib/plans";

describe("PlanCounters Component", () => {
  it("1. PlanCounters calcula color verde (<70%), ámbar (70-90%), rojo (>90%)", () => {
    expect(getColor(50)).toEqual({
      bg: "bg-white border-slate-100",
      bar: "bg-[var(--brand-primary)]",
      text: "text-slate-800",
    });

    expect(getColor(75)).toEqual({
      bg: "bg-amber-50 border-amber-200",
      bar: "bg-amber-500",
      text: "text-amber-700",
    });

    expect(getColor(95)).toEqual({
      bg: "bg-rose-50 border-rose-200",
      bar: "bg-rose-500",
      text: "text-rose-700",
    });

    const stats: PlanUsageStats = {
      plan: "BASIC",
      limits: getPlanLimits("BASIC"),
      usage: {
        members: 9,
        dailyMissions: 2,
        weeklyMissions: 0,
        seasons: 0,
        externalLinks: 0,
      },
    };

    const html = renderToStaticMarkup(React.createElement(PlanCounters, { stats }));
    expect(html).toContain("bg-rose-50");
    expect(html).toContain("text-rose-700");
  });

  it("2. PlanCounters muestra ∞ para límites Infinity", () => {
    const stats: PlanUsageStats = {
      plan: "FEDERATED",
      limits: getPlanLimits("FEDERATED"),
      usage: {
        members: 45,
        dailyMissions: 5,
        weeklyMissions: 2,
        seasons: 2,
        externalLinks: 8,
      },
    };

    const html = renderToStaticMarkup(React.createElement(PlanCounters, { stats }));
    expect(html).toContain("45");
    expect(html).toContain("/∞");
    expect(html).toContain("Enlaces externos");
  });
});
