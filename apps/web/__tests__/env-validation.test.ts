/**
 * env-validation.test.ts — Validación de schema y runtime de env.ts.
 *
 * El módulo env.ts es build-safe: no lanza al importar en build o test phase.
 * Por eso testeamos directamente:
 *   1. `envSchema.safeParse(...)` — validación estructural (URLs, longitudes).
 *   2. `validateRuntime(...)` — reglas de negocio (obligatorios por NODE_ENV).
 *
 * Esto nos permite testear la lógica real sin pelear con lifecycle events.
 */
import { describe, it, expect } from "vitest";
import { envSchema, validateRuntime } from "../env";

const VALID_ENV = {
  DATABASE_URL: "postgresql://patinaje_user:password@localhost:5432/patinaje?schema=public",
  NEXTAUTH_SECRET: "s3cr3t-de-al-menos-32-caracteres-para-la-prueba",
  NEXTAUTH_URL: "http://localhost:3000",
  NODE_ENV: "test" as const,
  ENCRYPTION_KEY: "a".repeat(64),
};

describe("env.ts — validación de schema", () => {
  it("1. schema pasa con todas las variables válidas", () => {
    const result = envSchema.safeParse(VALID_ENV);
    expect(result.success).toBe(true);
  });

  it("2. schema rechaza DATABASE_URL que no es URL", () => {
    const result = envSchema.safeParse({ ...VALID_ENV, DATABASE_URL: "no-es-url" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("DATABASE_URL"))).toBe(true);
    }
  });

  it("3. schema rechaza NEXTAUTH_SECRET de menos de 32 caracteres", () => {
    const result = envSchema.safeParse({ ...VALID_ENV, NEXTAUTH_SECRET: "corto" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("NEXTAUTH_SECRET"))).toBe(true);
    }
  });
});

describe("env.ts — validateRuntime (reglas de negocio)", () => {
  it("4. rechaza env sin DATABASE_URL al arrancar en runtime", () => {
    const parsed = envSchema.safeParse({ ...VALID_ENV, DATABASE_URL: undefined });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(() => validateRuntime(parsed.data)).toThrow(/DATABASE_URL/);
    }
  });

  it("5. rechaza NODE_ENV=production sin UPSTASH, ENCRYPTION_KEY y RESEND", () => {
    const parsed = envSchema.safeParse({
      ...VALID_ENV,
      NODE_ENV: "production",
      UPSTASH_REDIS_REST_URL: undefined,
      UPSTASH_REDIS_REST_TOKEN: undefined,
      ENCRYPTION_KEY: undefined,
      RESEND_API_KEY: undefined,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(() => validateRuntime(parsed.data)).toThrow(/UPSTASH/);
    }
  });

  it("6. permite NODE_ENV=production sin servicios externos si ALLOW_DEGRADED_PROD=true", () => {
    const parsed = envSchema.safeParse({
      ...VALID_ENV,
      NODE_ENV: "production",
      ALLOW_DEGRADED_PROD: "true",
      UPSTASH_REDIS_REST_URL: undefined,
      UPSTASH_REDIS_REST_TOKEN: undefined,
      ENCRYPTION_KEY: undefined,
      RESEND_API_KEY: undefined,
      SLACK_ALERT_WEBHOOK_URL: undefined,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(() => validateRuntime(parsed.data)).not.toThrow();
    }
  });
});