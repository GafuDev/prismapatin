/**
 * apps/web/__tests__/staging-config.test.ts
 *
 * Validación de configuración de aislamiento y seguridad de Staging (Fase 6.5):
 * 1. Valida aislamiento estricto de variables de entorno de staging (NEXTAUTH_URL y DATABASE_URL).
 * 2. Rechaza configuraciones con fuga de dominios productivos o credenciales débiles.
 */
import { describe, it, expect } from "vitest";
import { z } from "zod";

// Schema de validación para entornos de Staging
const stagingEnvSchema = z.object({
  NODE_ENV: z.literal("production"),
  DATABASE_URL: z.string().url().refine(
    (url) => url.includes("staging") || url.includes("5433"),
    "DATABASE_URL debe apuntar a la base de datos aislada de staging"
  ),
  NEXTAUTH_URL: z.string().url().refine(
    (url) => url.includes("staging."),
    "NEXTAUTH_URL debe apuntar a un subdominio de staging (ej. https://staging.prismapatin.cl)"
  ),
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET debe contener al menos 32 caracteres"),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional()
});

describe("Fase 6.5 — Staging & CD Pipeline Configuration", () => {
  it("1. valida aislamiento estricto de variables de entorno de staging", () => {
    const validStagingConfig = {
      NODE_ENV: "production" as const,
      DATABASE_URL: "postgresql://patinaje_staging:secretPass123@db:5432/patinaje_staging?schema=public",
      NEXTAUTH_URL: "https://staging.prismapatin.cl",
      NEXTAUTH_SECRET: "abcdef1234567890abcdef1234567890abcdef1234567890"
    };

    const result = stagingEnvSchema.safeParse(validStagingConfig);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.DATABASE_URL).toContain("staging");
      expect(result.data.NEXTAUTH_URL).toMatch(/^https:\/\/staging\./);
      expect(result.data.NODE_ENV).toBe("production");
    }
  });

  it("2. rechaza configuraciones con fuga de dominios productivos o flags inseguros", () => {
    const invalidLeakedConfig = {
      NODE_ENV: "production" as const,
      DATABASE_URL: "postgresql://patinaje_prod:secret@db:5432/patinaje_prod",
      NEXTAUTH_URL: "https://prismapatin.cl",
      NEXTAUTH_SECRET: "too-short"
    };

    const result = stagingEnvSchema.safeParse(invalidLeakedConfig);

    expect(result.success).toBe(false);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      expect(fieldErrors.DATABASE_URL).toBeDefined();
      expect(fieldErrors.NEXTAUTH_URL).toBeDefined();
      expect(fieldErrors.NEXTAUTH_SECRET).toBeDefined();
    }
  });
});

