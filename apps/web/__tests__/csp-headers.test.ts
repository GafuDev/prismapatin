import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { buildCspHeader, buildStrictReportCsp } from "../middleware";

describe("CSP y cabeceras de seguridad (AUD-012, AUD-024)", () => {
  it("omite localhost y unsafe-eval en CSP de producción", () => {
    const prodCsp = buildCspHeader(true);
    expect(prodCsp).not.toContain("localhost");
    expect(prodCsp).not.toContain("127.0.0.1");
    expect(prodCsp).not.toContain("'unsafe-eval'");
    expect(prodCsp).toContain("connect-src 'self'");
    expect(prodCsp).toContain("frame-ancestors 'none'");
  });

  it("permite localhost y unsafe-eval en desarrollo", () => {
    const devCsp = buildCspHeader(false);
    expect(devCsp).toContain("http://localhost:3000");
    expect(devCsp).toContain("'unsafe-eval'");
  });

  it("genera Report-Only estricto con nonce", () => {
    const strict = buildStrictReportCsp("abc123==");
    expect(strict).toContain("script-src 'self' 'nonce-abc123==' 'strict-dynamic'");
    expect(strict).not.toContain("'unsafe-eval'");
  });

  it("layout sanitiza colores de marca antes de inyectar CSS", () => {
    const layoutPath = path.resolve(__dirname, "../app/layout.tsx");
    const src = fs.readFileSync(layoutPath, "utf8");
    expect(src).toContain("HEX_COLOR_RE");
    expect(src).toContain("sanitizeHexColor");
  });

  it("evita cabeceras de seguridad duplicadas entre middleware y Caddy (AUD-024)", () => {
    const mwSrc = fs.readFileSync(path.resolve(__dirname, "../middleware.ts"), "utf8");
    expect(mwSrc).not.toContain('"X-Frame-Options"');
    expect(mwSrc).not.toContain('"Strict-Transport-Security"');
    expect(mwSrc).not.toContain('"Referrer-Policy"');

    for (const file of ["../../Caddyfile.prod", "../../Caddyfile.staging"]) {
      const caddy = fs.readFileSync(path.resolve(__dirname, "../", file), "utf8");
      expect(caddy).toContain('X-Frame-Options "DENY"');
      expect(caddy).toContain('Referrer-Policy "strict-origin-when-cross-origin"');
      expect(caddy).toContain('X-Content-Type-Options "nosniff"');
      expect(caddy).toContain("Strict-Transport-Security");
    }
  });
});
