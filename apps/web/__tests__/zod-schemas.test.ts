/**
 * zod-schemas.test.ts
 *
 * Tests de los esquemas Zod usados en las Server Actions.
 * Los schemas se replican aqui inline para aislar los tests de los imports
 * de next-auth / prisma que no estan disponibles en el entorno Vitest/Node.
 */
import { describe, it, expect } from "vitest";
import { z } from "zod";

// ─── Schemas replicados de los server actions ─────────────────────────────────

const idSchema = z.string().min(1).max(64);

const awardBadgeSchema = z.object({
  memberId: z.string().min(1).max(64),
  badgeId: z.string().min(1).max(64)
});

const updateSkillProgressSchema = z.object({
  memberId: z.string().min(1).max(64),
  skillId: z.string().min(1).max(64),
  score: z.number().int().min(0).max(100)
});

const completeMissionIdSchema = z.string().min(1).max(64);

// ─────────────────────────────────────────────────────────────────────────────
describe("idSchema", () => {
  it("acepta un CUID valido", () => {
    expect(idSchema.safeParse("clzk9x4j20000qxyz1234abcd").success).toBe(true);
  });

  it("rechaza string vacio", () => {
    expect(idSchema.safeParse("").success).toBe(false);
  });

  it("rechaza string de 65 caracteres", () => {
    expect(idSchema.safeParse("a".repeat(65)).success).toBe(false);
  });

  it("acepta string de exactamente 64 caracteres", () => {
    expect(idSchema.safeParse("a".repeat(64)).success).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("awardBadgeSchema", () => {
  it("acepta objeto valido", () => {
    expect(
      awardBadgeSchema.safeParse({ memberId: "mid-123", badgeId: "bid-456" }).success
    ).toBe(true);
  });

  it("rechaza objeto sin badgeId", () => {
    expect(awardBadgeSchema.safeParse({ memberId: "mid-123" }).success).toBe(false);
  });

  it("rechaza memberId vacio", () => {
    expect(
      awardBadgeSchema.safeParse({ memberId: "", badgeId: "bid-456" }).success
    ).toBe(false);
  });

  it("acepta campos adicionales (zod pasa por default)", () => {
    expect(
      awardBadgeSchema.safeParse({
        memberId: "mid-123",
        badgeId: "bid-456",
        extra: "ignored"
      }).success
    ).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("updateSkillProgressSchema", () => {
  it("score=0 es valido", () => {
    expect(
      updateSkillProgressSchema.safeParse({
        memberId: "m",
        skillId: "s",
        score: 0
      }).success
    ).toBe(true);
  });

  it("score=100 es valido", () => {
    expect(
      updateSkillProgressSchema.safeParse({
        memberId: "m",
        skillId: "s",
        score: 100
      }).success
    ).toBe(true);
  });

  it("score=101 es invalido", () => {
    expect(
      updateSkillProgressSchema.safeParse({
        memberId: "m",
        skillId: "s",
        score: 101
      }).success
    ).toBe(false);
  });

  it("score=-1 es invalido", () => {
    expect(
      updateSkillProgressSchema.safeParse({
        memberId: "m",
        skillId: "s",
        score: -1
      }).success
    ).toBe(false);
  });

  it("score=50.5 es invalido (no entero)", () => {
    expect(
      updateSkillProgressSchema.safeParse({
        memberId: "m",
        skillId: "s",
        score: 50.5
      }).success
    ).toBe(false);
  });

  it("score='50' (string) es invalido", () => {
    expect(
      updateSkillProgressSchema.safeParse({
        memberId: "m",
        skillId: "s",
        score: "50"
      }).success
    ).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("completeMissionIdSchema (FormData field)", () => {
  it("acepta un ID valido", () => {
    expect(completeMissionIdSchema.safeParse("mission-abc-123").success).toBe(true);
  });

  it("rechaza null (campo no enviado en FormData)", () => {
    expect(completeMissionIdSchema.safeParse(null).success).toBe(false);
  });

  it("rechaza undefined", () => {
    expect(completeMissionIdSchema.safeParse(undefined).success).toBe(false);
  });

  it("rechaza string vacio", () => {
    expect(completeMissionIdSchema.safeParse("").success).toBe(false);
  });

  it("rechaza string de 65 caracteres", () => {
    expect(completeMissionIdSchema.safeParse("x".repeat(65)).success).toBe(false);
  });
});

