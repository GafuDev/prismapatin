/**
 * sentry-scrubbing.test.ts
 *
 * Cobertura de seguridad y privacidad para Sentry (Fase 2.5):
 * 1. ofusca emails: elimina PII del usuario y redacta emails en mensajes.
 * 2. incluye correlationId: propaga correlationId en tags para trazabilidad.
 * 3. reenvío tunnel: valida POST /api/sentry-tunnel y bloquea targets no autorizados.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { scrubSentryEvent, type SentryScrubbableEvent } from "../lib/sentry-utils";
import { runWithCorrelationId } from "../lib/correlation";
import { POST as sentryTunnelRoute } from "../app/api/sentry-tunnel/route";
import { NextRequest } from "next/server";

describe("Sentry — Scrubbing y Tunnel (Fase 2.5)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    delete process.env.SENTRY_DSN;
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
  });

  it("1. ofusca emails — elimina campos PII de usuario y reemplaza emails en mensaje", () => {
    const rawEvent: SentryScrubbableEvent = {
      message: "Error procesando pago de usuaria patrona@clubpatin.org en pasarela",
      user: {
        id: "member-123",
        email: "menor@clubpatin.org",
        username: "patinadora_estrella",
        ip_address: "192.168.1.1"
      }
    };

    const scrubbed = scrubSentryEvent(rawEvent);

    expect(scrubbed.user?.email).toBeUndefined();
    expect(scrubbed.user?.username).toBeUndefined();
    expect(scrubbed.user?.ip_address).toBeUndefined();
    expect(scrubbed.user?.id).toBe("member-123");
    expect(scrubbed.message).toBe(
      "Error procesando pago de usuaria [REDACTED_EMAIL] en pasarela"
    );
  });

  it("2. incluye correlationId — inyecta el correlationId activo en tags", async () => {
    const testCorrelationId = "sentry-corr-uuid-4567";

    await runWithCorrelationId(testCorrelationId, async () => {
      const rawEvent: SentryScrubbableEvent = {
        message: "Operación crítica fallida",
        tags: { env: "test" }
      };

      const scrubbed = scrubSentryEvent(rawEvent);

      expect(scrubbed.tags?.correlationId).toBe(testCorrelationId);
      expect(scrubbed.tags?.env).toBe("test");
    });
  });

  it("3. reenvío tunnel — reenvía envelope válido y rechaza destinos maliciosos", async () => {
    process.env.SENTRY_DSN = "https://publickey@o12345.ingest.sentry.io/987654";

    // 3a. Reenvío exitoso de un envelope autorizado
    const validHeader = JSON.stringify({
      dsn: "https://publickey@o12345.ingest.sentry.io/987654"
    });
    const validEnvelopeBody = `${validHeader}\n{"type":"event"}\n{"error":"simulated"}`;

    const mockFetch = vi.fn().mockResolvedValue({
      status: 200,
      body: "ok"
    });
    vi.stubGlobal("fetch", mockFetch);

    const validReq = new NextRequest("http://localhost:3000/api/sentry-tunnel", {
      method: "POST",
      body: validEnvelopeBody
    });

    const res = await sentryTunnelRoute(validReq);
    expect(res.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledWith(
      "https://o12345.ingest.sentry.io/api/987654/envelope/",
      expect.objectContaining({
        method: "POST",
        body: validEnvelopeBody
      })
    );

    // 3b. Rechazo de intento de open proxy (host ajeno)
    const maliciousHeader = JSON.stringify({
      dsn: "https://attacker@evil-server.com/666"
    });
    const maliciousReq = new NextRequest("http://localhost:3000/api/sentry-tunnel", {
      method: "POST",
      body: `${maliciousHeader}\n{"type":"event"}`
    });

    const maliciousRes = await sentryTunnelRoute(maliciousReq);
    expect(maliciousRes.status).toBe(403);
  });
});

