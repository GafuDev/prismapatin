/**
 * badge-engine.test.ts
 *
 * Tests unitarios para la funcion isRuleCompleted del badge engine.
 * Se testea la logica de evaluacion de reglas sin llamar a Prisma.
 */
import { describe, it, expect } from "vitest";
import { BADGE_RULES } from "../services/gamification/badge-engine";

/**
 * Replica local de isRuleCompleted para testing unitario sin exportar
 * la funcion privada del modulo.
 */
function isRuleCompleted(
  rule: (typeof BADGE_RULES)[number],
  totalXp: number,
  completedSkills: number
): boolean {
  if (rule.type === "XP") return totalXp >= rule.threshold;
  return completedSkills >= rule.threshold;
}

describe("badge-engine — evaluacion de reglas", () => {
  describe("reglas de tipo XP", () => {
    it("no completa 'Esfuerzo' con 99 XP", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Esfuerzo")!;
      expect(isRuleCompleted(rule, 99, 0)).toBe(false);
    });

    it("completa 'Esfuerzo' con exactamente 100 XP", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Esfuerzo")!;
      expect(isRuleCompleted(rule, 100, 0)).toBe(true);
    });

    it("completa 'Prisma' con 5000 XP", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Prisma")!;
      expect(isRuleCompleted(rule, 5000, 0)).toBe(true);
    });

    it("no completa 'Prisma' con 4999 XP", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Prisma")!;
      expect(isRuleCompleted(rule, 4999, 0)).toBe(false);
    });
  });

  describe("reglas de tipo SKILLS_COMPLETED", () => {
    it("no completa 'Tecnica Inicial' con 4 skills", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Técnica Inicial")!;
      expect(isRuleCompleted(rule, 0, 4)).toBe(false);
    });

    it("completa 'Tecnica Inicial' con 5 skills", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Técnica Inicial")!;
      expect(isRuleCompleted(rule, 0, 5)).toBe(true);
    });

    it("completa 'Tecnica Avanzada' con 30 skills", () => {
      const rule = BADGE_RULES.find((r) => r.name === "Técnica Avanzada")!;
      expect(isRuleCompleted(rule, 0, 30)).toBe(true);
    });
  });

  describe("BADGE_RULES integridad", () => {
    it("contiene exactamente 8 reglas", () => {
      expect(BADGE_RULES).toHaveLength(8);
    });

    it("todas las reglas tienen name, icon, description, type y threshold", () => {
      BADGE_RULES.forEach((rule) => {
        expect(rule.name).toBeTruthy();
        expect(rule.icon).toBeTruthy();
        expect(rule.description).toBeTruthy();
        expect(["XP", "SKILLS_COMPLETED"]).toContain(rule.type);
        expect(rule.threshold).toBeGreaterThan(0);
      });
    });
  });
});
