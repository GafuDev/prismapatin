/**
 * celebrate.test.ts — Pruebas unitarias para efectos de confetti.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import confetti from "canvas-confetti";
import { celebrateLevelUp, celebrateBadge, GLIDE_COLORS } from "../lib/celebrate";

vi.mock("canvas-confetti", () => ({
  default: vi.fn(),
}));

describe("Celebrate — Efectos de confetti", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("1. celebrateLevelUp dispara 3 ráfagas de confetti con la paleta Glide", () => {
    celebrateLevelUp();

    // Ráfaga inicial inmediata
    expect(confetti).toHaveBeenCalledTimes(1);
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({
        particleCount: 120,
        colors: GLIDE_COLORS,
      })
    );

    // Avanza temporizadores para ráfagas 2 y 3
    vi.advanceTimersByTime(500);
    expect(confetti).toHaveBeenCalledTimes(3);
  });

  it("2. celebrateBadge dispara 1 ráfaga de confetti con los colores correctos", () => {
    celebrateBadge();

    expect(confetti).toHaveBeenCalledTimes(1);
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({
        particleCount: 60,
        spread: 70,
        colors: GLIDE_COLORS,
      })
    );
  });
});

