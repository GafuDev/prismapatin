/**
 * env.ts — Validación de variables de entorno.
 *
 * Estrategia:
 * - En BUILD (`npm_lifecycle_event === "build"` o `NEXT_PHASE === "phase-production-build"`):
 *   todas las variables son opcionales con defaults dummy. `next build` compila sin
 *   variables reales (útil para Docker build, CI, dev local sin .env).
 * - En RUNTIME (`npm run dev`, `npm run start`, producción real):
 *   validación estricta. Si falta algo obligatorio, el server falla al arrancar.
 * - En TEST (`NODE_ENV === "test"`): relax total, Vitest inyecta lo mínimo en setup.
 *
 * Esto es el patrón estándar de Next.js + Docker multi-stage: el build es reproducible
 * con defaults, el runtime exige las reales.
 */
import { z } from "zod";

const isBuildPhase =
  process.env.npm_lifecycle_event === "build" ||
  process.env.NEXT_PHASE === "phase-production-build";

// Todas opcionales en el schema base (la obligatoriedad se valida en runtime)
export const envSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  NEXTAUTH_SECRET: z.string().min(32).optional(),
  NEXTAUTH_URL: z.string().url().optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).optional(),
  SENTRY_DSN: z.string().url().optional(),
  GUARDIAN_CONSENT_AGE: z.coerce.number().default(14),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  ENCRYPTION_KEY: z.string().regex(/^[0-9a-f]{64}$/, "ENCRYPTION_KEY debe ser 32 bytes hex (64 chars)").optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.string().email().optional(),
});

// Defaults para build phase (Docker build, CI, dev sin .env)
const BUILD_DEFAULTS = {
  DATABASE_URL: "postgresql://build:build@localhost:5432/build",
  NEXTAUTH_SECRET: "build-placeholder-secret-min-32-chars-aaaa",
  NEXTAUTH_URL: "http://localhost:3000",
  NODE_ENV: "production",
  GUARDIAN_CONSENT_AGE: 14,
} as const;

/**
 * Valida los requisitos estrictos de runtime. Solo se invoca fuera de build y test.
 */
export function validateRuntime(data: z.infer<typeof envSchema>): void {
  const baseMissing = ["DATABASE_URL", "NEXTAUTH_SECRET", "NEXTAUTH_URL", "NODE_ENV"].filter(
    (k) => !data[k as keyof typeof data]
  );
  if (baseMissing.length) {
    throw new Error(
      `\n[env] Variables obligatorias ausentes:\n  • ${baseMissing.join("\n  • ")}\n` +
      `Revisa .env.example para los valores requeridos.\n`
    );
  }

  if (data.NODE_ENV === "production") {
    const prodMissing = [
      "UPSTASH_REDIS_REST_URL",
      "UPSTASH_REDIS_REST_TOKEN",
      "ENCRYPTION_KEY",
      "RESEND_API_KEY",
    ].filter((k) => !data[k as keyof typeof data]);
    if (prodMissing.length) {
      throw new Error(
        `\n[env] Variables de producción ausentes:\n  • ${prodMissing.join("\n  • ")}\n`
      );
    }
  }

  if (data.RESEND_API_KEY && !data.RESEND_FROM_EMAIL) {
    throw new Error(
      `\n[env] RESEND_FROM_EMAIL es obligatoria si RESEND_API_KEY está presente.\n`
    );
  }
}

// Parseo
const _parsed = envSchema.safeParse(process.env);

if (!_parsed.success && !isBuildPhase && process.env.NODE_ENV !== "test") {
  const issues = _parsed.error.issues
    .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  throw new Error(`\n[env] Variables de entorno inválidas:\n${issues}\n`);
}

// Validación estricta solo en runtime real (no build, no test)
if (!isBuildPhase && process.env.NODE_ENV !== "test") {
  if (!_parsed.success) {
    const issues = _parsed.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`\n[env] Variables inválidas:\n${issues}\n`);
  }
  validateRuntime(_parsed.data);
}

// Export: en build phase, defaults + lo que sí exista; en runtime, valores reales
export const env: z.infer<typeof envSchema> = isBuildPhase
  ? { ...BUILD_DEFAULTS, ...(_parsed.success ? _parsed.data : {}) }
  : _parsed.success
    ? _parsed.data
    : ({ ...BUILD_DEFAULTS } as z.infer<typeof envSchema>);