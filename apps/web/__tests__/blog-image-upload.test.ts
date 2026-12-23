import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { prisma } from "@repo/db";
import { isProtectedPath } from "../lib/auth-guard";
import { saveImage } from "../lib/avatar-storage";
import { processPostCoverImage } from "../lib/image-utils";
import { POST as uploadPostImage, DELETE as deletePostImage } from "../app/api/posts/[id]/image/route";

vi.mock("@repo/db", () => ({
  prisma: {
    post: { findFirst: vi.fn(), update: vi.fn() },
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

describe("A5 — Upload de imagen de portada de post", () => {
  let tmpUploadsDir: string;
  const originalUploadsDir = process.env.UPLOADS_DIR;
  let validPng: Buffer;

  beforeEach(async () => {
    vi.clearAllMocks();
    tmpUploadsDir = await fs.mkdtemp(path.join(os.tmpdir(), "patinaje-blog-img-"));
    process.env.UPLOADS_DIR = tmpUploadsDir;
    validPng = await sharp({
      create: { width: 80, height: 60, channels: 3, background: { r: 244, g: 114, b: 182 } },
    })
      .png()
      .toBuffer();
  });

  afterEach(async () => {
    process.env.UPLOADS_DIR = originalUploadsDir;
    await fs.rm(tmpUploadsDir, { recursive: true, force: true });
  });

  it("saveImage persiste archivo WebP en directorio indicado", async () => {
    const outUrl = await saveImage(Buffer.from("webp-bytes"), {
      dir: path.join(tmpUploadsDir, "posts", "t-1"),
      id: "post-1",
      publicPrefix: "/uploads/posts/t-1",
    });
    expect(outUrl).toBe("/uploads/posts/t-1/post-1.webp");
  });

  it("processPostCoverImage rechaza buffers > 5 MB o corruptos y convierte PNG válido a WebP", async () => {
    expect(await processPostCoverImage(Buffer.alloc(5 * 1024 * 1024 + 1))).toBeNull();
    expect(await processPostCoverImage(Buffer.from("not-an-image"))).toBeNull();
    const out = await processPostCoverImage(validPng);
    expect(out).not.toBeNull();
    expect(out!.subarray(0, 4).toString("ascii")).toBe("RIFF");
  });

  it("mantiene públicas las portadas de blog pero protegidos los avatares", () => {
    expect(isProtectedPath("/uploads/posts/t-1/post-1.webp")).toBe(false);
    expect(isProtectedPath("/uploads/avatars/t-1/member-1.webp")).toBe(true);
  });

  it("POST /api/posts/[id]/image exige sesión y autoría/ADMIN|OWNER", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce(null);
    const unauth = await uploadPostImage(
      new NextRequest("http://localhost:3000/api/posts/p-1/image", { method: "POST" }),
      { params: Promise.resolve({ id: "p-1" }) }
    );
    expect(unauth.status).toBe(401);

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-other", tenantId: "t-1", role: "MEMBER", isSuperAdmin: false },
    } as never);
    vi.mocked(prisma.post.findFirst).mockResolvedValueOnce({
      id: "p-1",
      tenantId: "t-1",
      authorId: "u-author",
      slug: "mi-post",
    } as never);
    const forbidden = await uploadPostImage(
      new NextRequest("http://localhost:3000/api/posts/p-1/image", { method: "POST" }),
      { params: Promise.resolve({ id: "p-1" }) }
    );
    expect(forbidden.status).toBe(403);
  });

  it("POST y DELETE guardan coverImage versionada (?v=<hash>) y la limpian al borrar", async () => {
    vi.mocked(getServerSession).mockResolvedValue({
      user: { id: "u-author", tenantId: "t-1", role: "COACH", isSuperAdmin: false },
    } as never);
    vi.mocked(prisma.post.findFirst).mockResolvedValue({
      id: "p-1",
      tenantId: "t-1",
      authorId: "u-author",
      slug: "mi-post",
    } as never);

    const fd = new FormData();
    fd.append("file", new File([new Uint8Array(validPng)], "cover.png", { type: "image/png" }));
    const req = new NextRequest("http://localhost:3000/api/posts/p-1/image", {
      method: "POST",
      body: fd,
    });
    const res = await uploadPostImage(req, { params: Promise.resolve({ id: "p-1" }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.coverImage).toMatch(/^\/uploads\/posts\/t-1\/p-1\.webp\?v=[0-9a-f]{10}$/);
    expect(prisma.post.update).toHaveBeenCalledWith({
      where: { id: "p-1" },
      data: { coverImage: json.coverImage },
    });

    const delRes = await deletePostImage(
      new NextRequest("http://localhost:3000/api/posts/p-1/image", { method: "DELETE" }),
      { params: Promise.resolve({ id: "p-1" }) }
    );
    expect(delRes.status).toBe(200);
    expect(prisma.post.update).toHaveBeenLastCalledWith({
      where: { id: "p-1" },
      data: { coverImage: null },
    });
  });
});
