import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getServerEnv, getAllowedOrigins } from "../app/lib/env";
import { envSchema } from "../env";

describe("app/lib/env — validación de entorno", () => {
  const saved = { ...process.env };

  beforeEach(() => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/patinaje";
    process.env.NEXTAUTH_SECRET = "s".repeat(32);
    process.env.NEXTAUTH_URL = "https://prismapatin.cl";
    process.env.POSTGRES_DB = "patinaje";
    process.env.POSTGRES_USER = "patinaje";
    process.env.POSTGRES_PASSWORD = "p".repeat(12);
    delete process.env.ALLOWED_ORIGINS;
  });

  afterEach(() => {
    process.env = { ...saved };
  });

  it("permite omitir ALLOWED_ORIGINS sin fallar validación", () => {
    const parsed = getServerEnv();
    expect(parsed.ALLOWED_ORIGINS).toBeUndefined();
    expect(getAllowedOrigins()).toEqual(["https://prismapatin.cl"]);
  });

  it("acepta ALLOWED_ORIGINS vacío y mantiene solo NEXTAUTH_URL", () => {
    process.env.ALLOWED_ORIGINS = "";
    expect(getAllowedOrigins()).toEqual(["https://prismapatin.cl"]);
  });

  it("parsea múltiples orígenes separados por coma", () => {
    process.env.ALLOWED_ORIGINS = "https://a.example, https://b.example ";
    expect(getAllowedOrigins()).toEqual([
      "https://prismapatin.cl",
      "https://a.example",
      "https://b.example",
    ]);
  });
});

describe("apps/web/env — ALLOW_DEGRADED_PROD", () => {
  const schema = envSchema.shape.ALLOW_DEGRADED_PROD;

  it("devuelve false cuando no está definida", () => {
    const result = schema.safeParse(undefined);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toBe(false);
  });

  it('transforma "true" a boolean true', () => {
    const result = schema.safeParse("true");
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toBe(true);
  });

  it('transforma "false" a boolean false (evita el bug de z.coerce.boolean)', () => {
    const result = schema.safeParse("false");
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toBe(false);
  });

  it.each(["0", "1", "yes", "TRUE", "FALSE", ""])(
    'rechaza el valor inválido "%s"',
    (invalidValue) => {
      const result = schema.safeParse(invalidValue);
      expect(result.success).toBe(false);
    }
  );
});