/**
 * level-service.test.ts
 *
 * Tests unitarios para calculateLevelProgress.
 * No requieren Prisma ni sesion: logica pura.
 */
import { describe, it, expect } from "vitest";
import { calculateLevelProgress } from "../services/gamification/level-service";

describe("calculateLevelProgress", () => {
  it("devuelve nivel 1 con 0 XP", () => {
    const result = calculateLevelProgress(0);
    expect(result.currentLevel).toBe(1);
    expect(result.isMaxLevel).toBe(false);
    expect(result.progressPercent).toBe(0);
  });

  it("sube a nivel 2 con exactamente 100 XP", () => {
    const result = calculateLevelProgress(100);
    expect(result.currentLevel).toBe(2);
    expect(result.currentXp).toBe(100);
  });

  it("calcula porcentaje parcial dentro de un nivel", () => {
    // Nivel 2 va de 100 a 250 (rango 150). Con 175 XP => 50%
    const result = calculateLevelProgress(175);
    expect(result.currentLevel).toBe(2);
    expect(result.progressPercent).toBe(50);
  });

  it("retorna nivel maximo (20) con XP maxima", () => {
    const result = calculateLevelProgress(35000);
    expect(result.currentLevel).toBe(20);
    expect(result.isMaxLevel).toBe(true);
    expect(result.progressPercent).toBe(100);
    expect(result.xpForNextLevel).toBe(0);
  });

  it("maneja XP negativa de forma segura (clamp a 0)", () => {
    const result = calculateLevelProgress(-500);
    expect(result.currentLevel).toBe(1);
    expect(result.currentXp).toBe(0);
  });

  it("maneja NaN de forma segura", () => {
    const result = calculateLevelProgress(NaN);
    expect(result.currentLevel).toBe(1);
    expect(result.currentXp).toBe(0);
  });
});
