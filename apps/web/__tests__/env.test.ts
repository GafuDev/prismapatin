import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getServerEnv, getAllowedOrigins } from "../app/lib/env";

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
