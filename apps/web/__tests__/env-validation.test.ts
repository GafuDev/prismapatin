/**
 * env-validation.test.ts — Cobertura del módulo apps/web/env.ts.
 * Verifica que la validación Zod falla rápido ante entornos mal configurados
 * y pasa correctamente con variables válidas.
 *
 * IMPORTANTE: cada caso restaura process.env para no contaminar otros tests.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";

// Variables de entorno mínimas válidas para Fase 1
const VALID_ENV = {
  DATABASE_URL:
    "postgresql://patinaje_user:password@localhost:5432/patinaje?schema=public",
  NEXTAUTH_SECRET: "s3cr3t-de-al-menos-32-caracteres-para-la-prueba",
  NEXTAUTH_URL: "http://localhost:3000",
  NODE_ENV: "test",
} as const;

// Guarda el env original para restaurarlo después de cada test
let originalEnv: NodeJS.ProcessEnv;

beforeEach(() => {
  originalEnv = { ...process.env };
});

afterEach(() => {
  // Restaura exactamente las keys que modificamos
  for (const key of Object.keys(VALID_ENV)) {
    if (key in originalEnv) {
      process.env[key] = originalEnv[key];
    } else {
      delete process.env[key];
    }
  }
  // Limpia el caché del módulo para que cada test re-evalúe el schema
  vi.resetModules();
});

// Importamos vi desde vitest globalmente
import { vi } from "vitest";

describe("env.ts — validación Zod al boot", () => {
  it("pasa con todas las variables válidas", async () => {
    Object.assign(process.env, VALID_ENV);

    // Importación dinámica para que process.env ya esté configurado
    const { env } = await import("../env");

    expect(env.DATABASE_URL).toBe(VALID_ENV.DATABASE_URL);
    expect(env.NEXTAUTH_SECRET).toBe(VALID_ENV.NEXTAUTH_SECRET);
    expect(env.NEXTAUTH_URL).toBe(VALID_ENV.NEXTAUTH_URL);
    expect(env.NODE_ENV).toBe("test");
  });

  it("lanza error cuando DATABASE_URL está ausente", async () => {
    Object.assign(process.env, VALID_ENV);
    delete process.env.DATABASE_URL;

    await expect(import("../env")).rejects.toThrow(
      "Variables de entorno inválidas"
    );
  });

  it("lanza error cuando DATABASE_URL no es una URL válida", async () => {
    Object.assign(process.env, VALID_ENV);
    process.env.DATABASE_URL = "no-es-una-url";

    await expect(import("../env")).rejects.toThrow(
      "DATABASE_URL debe ser una URL válida"
    );
  });

  it("lanza error cuando NEXTAUTH_SECRET tiene menos de 32 caracteres", async () => {
    Object.assign(process.env, VALID_ENV);
    process.env.NEXTAUTH_SECRET = "corto";

    await expect(import("../env")).rejects.toThrow("32 caracteres");
  });
});

