import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { getToken, type JWT } from "next-auth/jwt";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { handleAuth, isProtectedPath } from "../lib/auth-guard";
import { GET as uploadsGet } from "../app/uploads/[...path]/route";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next-auth/jwt", () => ({
  getToken: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

describe("AUD-013 — Privacidad de /uploads/** por tenant", () => {
  let tmpUploadsDir: string;
  const originalUploadsDir = process.env.UPLOADS_DIR;

  beforeEach(async () => {
    vi.clearAllMocks();
    tmpUploadsDir = await fs.mkdtemp(path.join(os.tmpdir(), "patinaje-uploads-"));
    process.env.UPLOADS_DIR = tmpUploadsDir;
    await fs.mkdir(path.join(tmpUploadsDir, "avatars", "tenant-a"), { recursive: true });
    await fs.writeFile(path.join(tmpUploadsDir, "avatars", "tenant-a", "member-1.webp"), "webp-avatar");
    await fs.writeFile(path.join(tmpUploadsDir, "avatars", "tenant-a", "logo-club.webp"), "webp-logo");
  });

  afterEach(async () => {
    process.env.UPLOADS_DIR = originalUploadsDir;
    await fs.rm(tmpUploadsDir, { recursive: true, force: true });
  });

  it("protege avatares de miembros pero mantiene públicos los logos de club", () => {
    expect(isProtectedPath("/uploads/avatars/tenant-a/member-1.webp")).toBe(true);
    expect(isProtectedPath("/uploads/mission-proofs/tenant-a/proof-1.webp")).toBe(true);
    expect(isProtectedPath("/uploads/avatars/tenant-a/logo-club.webp")).toBe(false);
  });

  it("handleAuth retorna 401 sin token y 403 para otro tenant en /uploads/avatars/*", async () => {
    vi.mocked(getToken).mockResolvedValueOnce(null);
    const unauthRes = await handleAuth(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/member-1.webp")
    );
    expect(unauthRes?.status).toBe(401);

    vi.mocked(getToken).mockResolvedValueOnce({
      sub: "u-other",
      tenantId: "tenant-b",
      role: "MEMBER",
    } as JWT);
    const crossTenantRes = await handleAuth(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/member-1.webp")
    );
    expect(crossTenantRes?.status).toBe(403);

    vi.mocked(getToken).mockResolvedValueOnce({
      sub: "u-same",
      tenantId: "tenant-a",
      role: "MEMBER",
    } as JWT);
    const sameTenantRes = await handleAuth(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/member-1.webp")
    );
    expect(sameTenantRes).toBeNull();
  });

  it("GET /uploads/[...path] exige sesión del mismo tenant para avatares y permite logo público", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce(null);
    const unauthAvatar = await uploadsGet(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/member-1.webp"),
      { params: Promise.resolve({ path: ["avatars", "tenant-a", "member-1.webp"] }) }
    );
    expect(unauthAvatar.status).toBe(401);

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-other", tenantId: "tenant-b", role: "MEMBER", isSuperAdmin: false },
    } as never);
    const crossAvatar = await uploadsGet(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/member-1.webp"),
      { params: Promise.resolve({ path: ["avatars", "tenant-a", "member-1.webp"] }) }
    );
    expect(crossAvatar.status).toBe(403);

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-same", tenantId: "tenant-a", role: "MEMBER", isSuperAdmin: false },
    } as never);
    const okAvatar = await uploadsGet(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/member-1.webp"),
      { params: Promise.resolve({ path: ["avatars", "tenant-a", "member-1.webp"] }) }
    );
    expect(okAvatar.status).toBe(200);
    expect(okAvatar.headers.get("Cache-Control")).toContain("private");

    // Logo de club accesible sin sesión
    const publicLogo = await uploadsGet(
      new NextRequest("http://localhost:3000/uploads/avatars/tenant-a/logo-club.webp"),
      { params: Promise.resolve({ path: ["avatars", "tenant-a", "logo-club.webp"] }) }
    );
    expect(publicLogo.status).toBe(200);
    expect(publicLogo.headers.get("Cache-Control")).toContain("public");
  });
});
