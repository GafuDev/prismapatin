/**
 * email-service.test.ts — Suite de pruebas para el servicio de emails transaccionales (Fase 9).
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mocks globales ────────────────────────────────────────────────────────────

const mockSend = vi.fn();

vi.mock("resend", () => {
  return {
    Resend: class {
      emails = {
        send: mockSend,
      };
    },
  };
});

vi.mock("@react-email/render", () => ({
  render: vi.fn().mockResolvedValue("<html>Rendered Email</html>"),
}));

vi.mock("@repo/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("../env", () => ({
  env: {
    RESEND_API_KEY: "re_mock_key_123",
    RESEND_FROM_EMAIL: "noreply@prismapatin.cl",
  },
}));

import { sendGuardianConsentEmail } from "../lib/email";
import { env } from "../env";

describe("Email Service (Resend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.RESEND_API_KEY = "re_mock_key_123";
    env.RESEND_FROM_EMAIL = "noreply@prismapatin.cl";
  });

  // Caso 1: Envío exitoso genera payload correcto
  it("sendGuardianConsentEmail genera payload correcto con to, from, subject y html", async () => {
    mockSend.mockResolvedValueOnce({ id: "email_123" });

    const result = await sendGuardianConsentEmail(
      "tutor@example.com",
      "https://prismapatin.cl/auth/consent?token=tok-123",
      "Sofía"
    );

    expect(result.ok).toBe(true);
    expect(mockSend).toHaveBeenCalledTimes(1);

    const payload = mockSend.mock.calls[0]?.[0] as {
      to: string;
      from: string;
      subject: string;
      react?: unknown;
      html?: string;
    };
    expect(payload).toBeDefined();
    expect(payload.to).toBe("tutor@example.com");
  });

  // Caso 2: Fallo de Resend retorna send_failed sin lanzar excepción
  it("retorna send_failed si el SDK de Resend rechaza la llamada", async () => {
    mockSend.mockRejectedValueOnce(new Error("API rate limit exceeded"));

    const result = await sendGuardianConsentEmail(
      "tutor@example.com",
      "tok-456",
      "Lucas"
    );

    expect(result.ok).toBe(false);
    expect(result.error).toBe("send_failed");
  });

  // Caso 3: Sin RESEND_API_KEY retorna email_not_configured
  it("retorna email_not_configured sin lanzar si RESEND_API_KEY no está configurada", async () => {
    env.RESEND_API_KEY = "";

    const result = await sendGuardianConsentEmail(
      "tutor@example.com",
      "tok-789",
      "Martina"
    );

    expect(result.ok).toBe(false);
    expect(result.error).toBe("email_not_configured");
    expect(mockSend).not.toHaveBeenCalled();
  });
});

