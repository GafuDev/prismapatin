/**
 * alerting.test.ts — Pruebas unitarias del servicio de alertas críticas (V2.3).
 *
 * Valida:
 * 1. Despacho exitoso de alerta ante error crítico.
 * 2. Filtrado y omisión de eventos de nivel warning/info.
 * 3. Resiliencia ante timeouts del webhook sin bloquear la aplicación.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { sendAlert, sendSlackAlert } from "../lib/alerting";
import { POST as alertsPost } from "../app/api/alerts/route";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

describe("V2.3 — Alerting Service (Slack + Email)", () => {
  const originalEnv = process.env;
  const mockWebhookUrl = "https://hooks.slack.com/services/T00/B00/test-alert-webhook";

  beforeEach(() => {
    vi.resetAllMocks();
    process.env = { ...originalEnv, SLACK_ALERT_WEBHOOK_URL: mockWebhookUrl };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("1. envía alerta a Slack exitosamente en error crítico", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => "ok",
    });
    vi.stubGlobal("fetch", fetchMock);

    const payload = {
      title: "Fallo en Base de Datos",
      message: "Pool de conexiones agotado",
      level: "critical" as const,
      context: { tenantId: "tenant_alpha", activeConnections: 100 },
    };

    const result = await sendAlert(payload);

    expect(result.ok).toBe(true);
    expect(result.slack).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      mockWebhookUrl,
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: expect.stringContaining("CRITICAL"),
      })
    );
  });

  it("2. NO envía alerta externa ante eventos de tipo warning", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const payload = {
      title: "Uso de memoria elevado",
      message: "Memoria RAM al 75%",
      level: "warning" as const,
    };

    const result = await sendAlert(payload);

    expect(result.ok).toBe(true);
    expect(result.slack).toBe(false);
    expect(result.email).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("3. timeout o fallo de red en webhook no bloquea el flujo principal", async () => {
    const fetchTimeoutMock = vi.fn().mockImplementation(() => {
      return new Promise((_, reject) => {
        setTimeout(() => {
          reject(new DOMException("The operation was aborted.", "AbortError"));
        }, 10);
      });
    });
    vi.stubGlobal("fetch", fetchTimeoutMock);

    const payload = {
      title: "Error Asíncrono",
      message: "Excepción no controlada",
      level: "error" as const,
    };

    // Probamos sendSlackAlert con timeout agresivo de 5ms
    const slackOk = await sendSlackAlert(mockWebhookUrl, payload, 5);

    expect(slackOk).toBe(false);

    // Probamos que sendAlert capture cualquier timeout y no lance excepción
    const alertResult = await sendAlert(payload);
    expect(alertResult.ok).toBe(false);
    expect(alertResult.slack).toBe(false);
  });

  it("4. POST /api/alerts exige sesión (401 sin cookie) y aplica rate limit (429 >10 req/min)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce(null);
    const unauthReq = new NextRequest("http://localhost:3000/api/alerts", {
      method: "POST",
      body: JSON.stringify({ title: "T", message: "M", level: "info" }),
    });
    const unauthRes = await alertsPost(unauthReq);
    expect(unauthRes.status).toBe(401);

    for (let i = 0; i < 10; i++) {
      vi.mocked(getServerSession).mockResolvedValueOnce({
        user: { id: "user-rl-test", tenantId: "tenant-1", role: "MEMBER" },
      } as never);
      const okReq = new NextRequest("http://localhost:3000/api/alerts", {
        method: "POST",
        body: JSON.stringify({ title: "T", message: "M", level: "info" }),
      });
      const okRes = await alertsPost(okReq);
      expect(okRes.status).toBe(200);
    }

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "user-rl-test", tenantId: "tenant-1", role: "MEMBER" },
    } as never);
    const rlReq = new NextRequest("http://localhost:3000/api/alerts", {
      method: "POST",
      body: JSON.stringify({ title: "T", message: "M", level: "info" }),
    });
    const rlRes = await alertsPost(rlReq);
    expect(rlRes.status).toBe(429);
  });
});

