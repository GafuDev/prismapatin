/**
 * plans-ui.test.ts — Pruebas unitarias para PlanUsageCard y showPlanLimitReached.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Swal from "sweetalert2";
import PlanUsageCard from "../components/settings/PlanUsageCard";
import { showPlanLimitReached } from "../lib/confirm";
import type { PlanUsageStats } from "../lib/plan-guard";
import { getPlanLimits } from "../lib/plans";

vi.mock("sweetalert2", () => {
  const fireMock = vi.fn();
  const mixinMock = vi.fn().mockReturnValue({ fire: vi.fn() });
  return {
    default: {
      fire: fireMock,
      mixin: mixinMock,
    },
  };
});

describe("Plans UI Components & Helpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. PlanUsageCard renderiza nombre del plan correcto (BASIC → 'Básico')", () => {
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

    const html = renderToStaticMarkup(React.createElement(PlanUsageCard, { stats }));

    expect(html).toContain("Mi Plan");
    expect(html).toContain("Básico");
    expect(html).toContain("5 / 10");
  });

  it("2. PlanUsageCard muestra Infinity como '∞'", () => {
    const stats: PlanUsageStats = {
      plan: "FEDERATED",
      limits: getPlanLimits("FEDERATED"),
      usage: {
        members: 42,
        dailyMissions: 10,
        weeklyMissions: 5,
        seasons: 3,
        externalLinks: 12,
      },
    };

    const html = renderToStaticMarkup(React.createElement(PlanUsageCard, { stats }));

    expect(html).toContain("Federado");
    expect(html).toContain("∞");
    expect(html).toContain("42 / ∞");
  });

  it("3. PlanUsageCard marca barra roja cuando used >= limit", () => {
    const stats: PlanUsageStats = {
      plan: "BASIC",
      limits: getPlanLimits("BASIC"),
      usage: {
        members: 10,
        dailyMissions: 1,
        weeklyMissions: 1,
        seasons: 1,
        externalLinks: 0,
      },
    };

    const html = renderToStaticMarkup(React.createElement(PlanUsageCard, { stats }));

    expect(html).toContain("bg-rose-500");
    expect(html).toContain("text-rose-600");
    expect(html).toContain("10 / 10");
  });

  it("4. showPlanLimitReached llama Swal.fire con opciones correctas", async () => {
    vi.mocked(Swal.fire).mockResolvedValueOnce({
      isConfirmed: true,
      isDenied: false,
      isDismissed: false,
    });

    await showPlanLimitReached({
      message: "Límite de deportistas alcanzado para el plan actual",
      used: 10,
      limit: 10,
    });

    expect(Swal.fire).toHaveBeenCalledTimes(1);
    const callArgs = vi.mocked(Swal.fire).mock.calls[0]?.[0] as {
      title?: string;
      icon?: string;
      html?: string;
      confirmButtonText?: string;
    };

    expect(callArgs.title).toBe("Límite de plan alcanzado");
    expect(callArgs.icon).toBe("warning");
    expect(callArgs.html).toContain("Límite de deportistas alcanzado para el plan actual");
    expect(callArgs.html).toContain("Usados: <strong>10</strong> de <strong>10</strong>");
    expect(callArgs.html).toContain("Contacta a Prisma Patín para actualizar tu plan.");
    expect(callArgs.confirmButtonText).toBe("Entendido");
  });
});
