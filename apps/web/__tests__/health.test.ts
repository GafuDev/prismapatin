import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { prisma } from "@repo/db";
import { GET as healthGet } from "../app/api/health/route";

vi.mock("@repo/db", () => ({
  prisma: {
    $queryRaw: vi.fn(),
  },
}));

vi.mock("../app/lib/env", () => ({
  getServerEnv: vi.fn(() => ({})),
}));

describe("GET /api/health (AUD-023)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 200 { status: 'ok', database: 'ok' } cuando la BD responde", async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([1] as never);
    const req = new NextRequest("http://localhost:3000/api/health");
    const res = await healthGet(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", database: "ok" });
  });

  it("retorna 503 sin filtrar error.message cuando la BD falla", async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValueOnce(
      new Error("FATAL: password authentication failed for user patinaje_prod")
    );
    const req = new NextRequest("http://localhost:3000/api/health");
    const res = await healthGet(req);
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body).toEqual({ status: "error", database: "error" });
    expect(JSON.stringify(body)).not.toContain("FATAL");
    expect(JSON.stringify(body)).not.toContain("patinaje_prod");
  });
});
