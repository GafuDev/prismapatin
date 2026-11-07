/**
 * sports-webhook.test.ts — 8 casos para el webhook deportivo (Fase 8).
 * Mockeamos prisma, bcryptjs y crypto para tests unitarios rápidos.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type * as CryptoModule from "../lib/crypto";
// ── Mocks globales ────────────────────────────────────────────────────────────

vi.mock("@repo/db", () => ({
  prisma: {
    apiKey: { findUnique: vi.fn() },
    webhookEvent: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
    },
    pointLog: { findMany: vi.fn() },
    member: { findFirst: vi.fn() },
  },
}));

vi.mock("bcryptjs", () => ({ compare: vi.fn() }));

vi.mock("../lib/crypto", () => ({
  decryptSecret: vi.fn(() => "raw-secret-value"),
  computeHmac: vi.fn(() => "valid-hmac"),
  safeCompare: vi.fn((a: string, b: string) => a === b),
}));

vi.mock("../app/actions/gamification-actions", () => ({
  awardSystemPoints: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../env", () => ({
  env: { ENCRYPTION_KEY: "a".repeat(64), NODE_ENV: "test" },
}));

// ── Imports post-mock ─────────────────────────────────────────────────────────

import { prisma } from "@repo/db";
import { compare } from "bcryptjs";
import { safeCompare, decryptSecret } from "../lib/crypto";
import { calcXp } from "../services/webhooks/sports-webhook-service";

// ── Helper: construir NextRequest simulado ────────────────────────────────────

function makeRequest(overrides: Partial<{
  body: string;
  apiKey: string | null;
  signature: string | null;
}> = {}) {
  const { body = JSON.stringify({ eventId: "e1", eventType: "WORKOUT_COMPLETED", memberEmail: "a@b.com", durationMinutes: 45 }),
    apiKey = "keyid.secret", signature = "sha256=valid-hmac" } = overrides;

  return new Request("http://localhost/api/webhooks/sports-app", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(apiKey !== null && { "X-Api-Key": apiKey }),
      ...(signature !== null && { "X-Signature-SHA256": signature }),
    },
    body,
  });
}

// ── Helper: mockear DB con API key válida activa ──────────────────────────────

function setupValidKey() {
  vi.mocked(prisma.apiKey.findUnique).mockResolvedValue({
    id: "k1", keyId: "keyid", keyHash: "$2b$hash", secretEncrypted: "enc",
    name: "Test", isActive: true, revokedAt: null, tenantId: "t1", createdAt: new Date(),
  } as never);
  vi.mocked(compare).mockResolvedValue(true as never);
  vi.mocked(prisma.webhookEvent.findUnique).mockResolvedValue(null);
  vi.mocked(prisma.webhookEvent.upsert).mockResolvedValue({} as never);
  vi.mocked(prisma.webhookEvent.update).mockResolvedValue({} as never);
  vi.mocked(prisma.member.findFirst).mockResolvedValue({ id: "m1" } as never);
  vi.mocked(prisma.pointLog.findMany).mockResolvedValue([]);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("POST /api/webhooks/sports-app", () => {
  beforeEach(() => vi.clearAllMocks());

  // Caso 1: flujo feliz
  it("devuelve 200 y otorga XP con key válida y HMAC correcto", async () => {
    setupValidKey();
    vi.mocked(safeCompare).mockReturnValue(true);

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest() as never);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.xpAwarded).toBe(30); // 45 min → 30 XP
  });

  // Caso 2: API key revocada
  it("devuelve 401 si la API key está revocada", async () => {
    vi.mocked(prisma.apiKey.findUnique).mockResolvedValue({
      id: "k2", keyId: "keyid", keyHash: "$2b$h", secretEncrypted: "e",
      name: "Rev", isActive: true, revokedAt: new Date(), tenantId: "t1", createdAt: new Date(),
    } as never);

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest() as never);
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("invalid_api_key");
  });

  // Caso 3: HMAC inválido
  it("devuelve 401 si la firma HMAC no coincide", async () => {
    setupValidKey();
    vi.mocked(safeCompare).mockReturnValue(false);

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest({ signature: "sha256=wrong" }) as never);
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("invalid_signature");
  });

  // Caso 4: cuerpo > 10 KB
  it("devuelve 413 si el payload supera 10 KB", async () => {
    setupValidKey();
    vi.mocked(safeCompare).mockReturnValue(true);

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest({ body: "x".repeat(10_241) }) as never);
    expect(res.status).toBe(413);
  });

  // Caso 5: eventId duplicado → deduplicado
  it("devuelve 200 deduped:true sin otorgar XP si eventId ya existe", async () => {
    setupValidKey();
    vi.mocked(safeCompare).mockReturnValue(true);
    vi.mocked(prisma.webhookEvent.findUnique).mockResolvedValue({
      id: "we1", status: "PROCESSED",
    } as never);

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest() as never);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.deduped).toBe(true);
  });

  // Caso 6: mapeo de XP por duración
  it.each([
    [20, 15],
    [30, 30],
    [60, 50],
  ])("calcXp(%i min) === %i XP", (mins, expected) => {
    expect(calcXp(mins)).toBe(expected);
  });

  // Caso 7: cap diario — no otorga XP si ya se alcanzó el límite
  it("no otorga XP si el miembro ya alcanzó el cap diario de 50 XP", async () => {
    setupValidKey();
    vi.mocked(safeCompare).mockReturnValue(true);
    // Simula 50 XP ya otorgados hoy
    vi.mocked(prisma.pointLog.findMany).mockResolvedValue([
      { points: 30 }, { points: 20 },
    ] as never);

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest() as never);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.xpAwarded).toBe(0);
  });

  // Caso 8: secretEncrypted corrupto → 401 sin filtrar detalles
  it("devuelve 401 sin filtrar info interna si decryptSecret lanza", async () => {
    setupValidKey();
    vi.mocked(safeCompare).mockReturnValue(true);
    vi.mocked(decryptSecret).mockImplementation(() => { throw new Error("bad key"); });

    const { POST } = await import("../app/api/webhooks/sports-app/route");
    const res = await POST(makeRequest() as never);
    const body = await res.json();

    // verifyApiKey captura el throw y retorna 401 invalid_api_key (comportamiento más seguro que 500)
    expect(res.status).toBe(401);
    expect(body.error).toBe("invalid_api_key");

    // Aunque el mensaje de error contenía "bad key", no debe llegar al cliente
    expect(JSON.stringify(body)).not.toContain("internal");
    expect(JSON.stringify(body)).not.toContain("bad key");
  });

  // Caso 9: crypto real (sin mocks) — valida que la criptografía funciona end-to-end
  it("crypto real: HMAC estable y AES-GCM reversible", async () => {
    const realCrypto = await vi.importActual<typeof CryptoModule>("../lib/crypto");

    const secret = "raw-secret-test";
    const body = '{"eventId":"e1","eventType":"WORKOUT_COMPLETED"}';

    // HMAC determinístico + verificación
    const sig = realCrypto.computeHmac(body, secret);
    expect(realCrypto.safeCompare(sig, sig)).toBe(true);
    expect(realCrypto.safeCompare(sig, "wrong")).toBe(false);

    // AES-256-GCM round-trip
    const hexKey = "a".repeat(64);
    const encrypted = realCrypto.encryptSecret(secret, hexKey);
    expect(realCrypto.decryptSecret(encrypted, hexKey)).toBe(secret);

    // Clave distinta debe fallar
    expect(() => realCrypto.decryptSecret(encrypted, "b".repeat(64))).toThrow();
  });
});

