/**
 * apps/web/__tests__/rate-limit-redis.test.ts
 *
 * Suite de pruebas para Rate Limiting con Redis y fallback en memoria (Fase 5):
 * 1. Pase dentro de cuota (petición permitida con status 200).
 * 2. 429 al exceder cuota configurada.
 * 3. Separación estricta por IP (IP A excede sin afectar IP B).
 * 4. Bypass en rutas públicas (no consumen tokens de rate limit).
 * 5. Degradación sin crash si Redis cae (fail-open para general/webhooks, fail-closed para auth).
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import * as rateLimitModule from "../lib/rate-limit";

function createRequest(path: string, ip?: string): NextRequest {
  const headers = new Headers();
  if (ip) {
    headers.set("x-forwarded-for", ip);
  }
  return new NextRequest(new URL(`http://localhost:3000${path}`), { headers });
}

describe("Fase 5 — Redis Rate Limiting Distribuido", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rateLimitModule.resetMemoryRateLimit();
  });

  it("1. pase dentro de cuota — permite peticiones dentro del límite", async () => {
    const req = createRequest("/api/auth/signin", "192.168.1.1");
    const res = await middleware(req);
    expect(res.status).toBe(200);
  });

  it("2. 429 al exceder — bloquea peticiones que superan el límite", async () => {
    const ip = "192.168.1.2";
    for (let i = 0; i < 10; i++) {
      await middleware(createRequest("/api/auth/signin", ip));
    }
    const res = await middleware(createRequest("/api/auth/signin", ip));
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error).toBe("Too many requests");
  });

  it("3. separación por IP — IP agotada no bloquea a otra IP", async () => {
    const ipA = "192.168.1.3";
    const ipB = "192.168.1.4";
    for (let i = 0; i < 10; i++) {
      await middleware(createRequest("/api/auth/signin", ipA));
    }
    const resA = await middleware(createRequest("/api/auth/signin", ipA));
    const resB = await middleware(createRequest("/api/auth/signin", ipB));
    expect(resA.status).toBe(429);
    expect(resB.status).toBe(200);
  });

  it("4. bypass en rutas públicas — no consumen cuota", async () => {
    for (let i = 0; i < 15; i++) {
      const res = await middleware(createRequest("/join", "192.168.1.5"));
      expect(res.status).toBe(200);
    }
  });

  it("5. degradación sin crash — fail-open en webhook y fail-closed en auth", async () => {
    const spy = vi.spyOn(rateLimitModule, "rateLimit");
    spy.mockRejectedValue(new Error("Redis offline"));

    const authRes = await middleware(createRequest("/api/auth/signin", "192.168.1.6"));
    expect(authRes.status).toBe(429);

    const webhookRes = await middleware(createRequest("/api/webhooks/payment", "192.168.1.6"));
    expect(webhookRes.status).toBe(200);

    spy.mockRestore();
  });
});

