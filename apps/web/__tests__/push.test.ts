/**
 * push.test.ts — Pruebas unitarias para endpoint de suscripción a notificaciones push.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "../app/api/push/subscribe/route";
import { getServerSession } from "next-auth";
import type { NextRequest } from "next/server";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("@repo/db", () => ({
  prisma: {
    pushSubscription: {
      upsert: vi.fn(),
    },
    member: {
      findFirst: vi.fn(),
    },
  },
}));

describe("V2.9.3 Web Push API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. POST /api/push/subscribe sin sesión retorna 401", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce(null);

    const req = {
      json: vi.fn().mockResolvedValue({}),
      headers: new Headers(),
    } as unknown as NextRequest;

    const res = await POST(req);
    expect(res.status).toBe(401);

    const json = await res.json();
    expect(json).toEqual({ error: "UNAUTHORIZED" });
  });

  it("2. POST /api/push/subscribe con payload inválido retorna 400", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-1", tenantId: "t-1" },
    } as never);

    const req = {
      json: vi.fn().mockResolvedValue({ invalid: "data" }),
      headers: new Headers(),
    } as unknown as NextRequest;

    const res = await POST(req);
    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toEqual({ error: "BAD_REQUEST" });
  });
});
