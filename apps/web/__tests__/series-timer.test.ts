import { describe, it, expect, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Timer, { formatCountdown } from "../components/Timer";
import { computeSetTransition } from "../lib/series-timer";

describe("B1 — Timer de descanso entre series", () => {
  it("Timer renderiza cuenta regresiva y botón Saltar", () => {
    const html = renderToStaticMarkup(
      React.createElement(Timer, {
        seconds: 45,
        label: "Descanso · Sentadillas",
        onComplete: vi.fn(),
        onSkip: vi.fn(),
      })
    );
    expect(formatCountdown(45)).toBe("00:45");
    expect(html).toContain("00:45");
    expect(html).toContain("Saltar");
    expect(html).toContain("Descanso · Sentadillas");
  });

  it("inicia countdown con restSec al marcar serie intermedia y apunta a set i+1", () => {
    const exercises = [
      { id: "ex-1", sets: 3, restSec: 45 },
      { id: "ex-2", sets: 2, restSec: 30 },
    ];
    const res = computeSetTransition(exercises, new Set(), "ex-1", 0);

    expect(res.markedDone).toBe(true);
    expect(res.exerciseCompleted).toBe(false);
    expect(res.missionCompleted).toBe(false);
    expect(res.startRestSec).toBe(45);
    expect(res.nextSet).toEqual({ exerciseId: "ex-1", setIndex: 1 });
  });

  it("marca ejercicio completado cuando se termina su última serie y pasa al siguiente ejercicio", () => {
    const exercises = [
      { id: "ex-1", sets: 2, restSec: 30 },
      { id: "ex-2", sets: 2, restSec: 20 },
    ];
    const initial = new Set(["ex-1:0"]);
    const res = computeSetTransition(exercises, initial, "ex-1", 1);

    expect(res.exerciseCompleted).toBe(true);
    expect(res.missionCompleted).toBe(false);
    expect(res.startRestSec).toBe(30);
    expect(res.nextSet).toEqual({ exerciseId: "ex-2", setIndex: 0 });
  });

  it("no inicia descanso al completar la última serie de la misión", () => {
    const exercises = [{ id: "ex-1", sets: 2, restSec: 30 }];
    const res = computeSetTransition(exercises, new Set(["ex-1:0"]), "ex-1", 1);

    expect(res.exerciseCompleted).toBe(true);
    expect(res.missionCompleted).toBe(true);
    expect(res.startRestSec).toBeNull();
    expect(res.nextSet).toBeNull();
  });
});
