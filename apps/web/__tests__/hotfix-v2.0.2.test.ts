/**
 * hotfix-v2.0.2.test.ts — Pruebas para HOTFIX v2.0.2 (Nav Super Admin, Logout y Compresión)
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import { compressImage } from "../lib/image-compress";
import { SuperAdminLogout } from "../components/super-admin/SuperAdminLogout";
import { signOut } from "next-auth/react";
import { confirmAction } from "../lib/confirm";

vi.mock("next-auth/react", () => ({
  signOut: vi.fn(),
}));

vi.mock("../lib/confirm", () => ({
  confirmAction: vi.fn(),
  toastError: vi.fn(),
}));

describe("HOTFIX v2.0.2 — Nav Super Admin + Logout + Fix 413", () => {
  const originalOffscreenCanvas = globalThis.OffscreenCanvas;
  const originalCreateImageBitmap = globalThis.createImageBitmap;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    globalThis.OffscreenCanvas = originalOffscreenCanvas;
    globalThis.createImageBitmap = originalCreateImageBitmap;
  });

  it("1. compressImage comprime archivo >1.5MB → retorna File con size menor al original y type: 'image/jpeg'", async () => {
    class MockOffscreenCanvas {
      width: number;
      height: number;
      constructor(w: number, h: number) {
        this.width = w;
        this.height = h;
      }
      getContext() {
        return {
          drawImage: vi.fn(),
        };
      }
      async convertToBlob() {
        return new Blob([new Uint8Array(800 * 1024)], { type: "image/jpeg" });
      }
    }

    (globalThis as unknown as Record<string, unknown>).OffscreenCanvas = MockOffscreenCanvas;
    (globalThis as unknown as Record<string, unknown>).createImageBitmap = vi.fn().mockResolvedValue({
      width: 3840,
      height: 2160,
      close: vi.fn(),
    });

    const originalSize = 3 * 1024 * 1024;
    const bigFile = new File([new Uint8Array(originalSize)], "camara-foto.png", {
      type: "image/png",
    });

    const result = await compressImage(bigFile);

    expect(result).not.toBe(bigFile);
    expect(result.size).toBeLessThan(originalSize);
    expect(result.type).toBe("image/jpeg");
    expect(result.name).toBe("camara-foto.jpg");
  });

  it("2. compressImage no toca archivo <1.5MB → retorna el mismo File (referencia idéntica)", async () => {
    const smallFile = new File([new Uint8Array(500 * 1024)], "small.jpg", {
      type: "image/jpeg",
    });

    const result = await compressImage(smallFile);
    expect(result).toBe(smallFile);
  });

  it("3. compressImage no toca archivos no-imagen → retorna el File original (ej. application/pdf)", async () => {
    const pdfFile = new File([new Uint8Array(2 * 1024 * 1024)], "document.pdf", {
      type: "application/pdf",
    });

    const result = await compressImage(pdfFile);
    expect(result).toBe(pdfFile);
  });

  it("4. SuperAdminLogout invoca signOut tras confirmación → mock de signOut es llamado 1 vez con { callbackUrl: '/' } cuando confirmAction retorna true", async () => {
    vi.mocked(confirmAction).mockResolvedValueOnce(true);

    const button = SuperAdminLogout();
    await button.props.onClick();

    expect(confirmAction).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/" });
  });

  it("5. /dashboard/page.tsx no contiene redirect a /super-admin → test estático verificando ausencia del patrón", () => {
    const pagePath = fs.existsSync(path.join(process.cwd(), "app", "dashboard", "page.tsx"))
      ? path.join(process.cwd(), "app", "dashboard", "page.tsx")
      : path.join(process.cwd(), "apps", "web", "app", "dashboard", "page.tsx");
    const content = fs.readFileSync(pagePath, "utf-8");

    const hasSuperAdminRedirect =
      /redirect\s*\(\s*["']\/super-admin["']\s*\)/.test(content) ||
      /isSuperAdmin.*redirect/.test(content);

    expect(hasSuperAdminRedirect).toBe(false);
  });
});
