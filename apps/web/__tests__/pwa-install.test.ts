/**
 * pwa-install.test.ts — Pruebas unitarias para PWA manifest e install prompt.
 */
import { describe, it, expect } from "vitest";
import manifest from "../app/manifest";
import { checkIsIOS } from "../lib/pwa-install";

describe("V2.9.1 PWA Base: Manifest & Install Hook", () => {
  it("1. manifest() retorna start_url: '/dashboard' y 3 icons", () => {
    const data = manifest();
    expect(data.start_url).toBe("/dashboard");
    expect(data.display).toBe("standalone");
    expect(data.icons).toHaveLength(3);
    expect(data.icons?.[0]?.src).toBe("/icons/icon-192.png");
    expect(data.icons?.[1]?.src).toBe("/icons/icon-512.png");
    expect(data.icons?.[2]?.src).toBe("/icons/icon-maskable-512.png");
  });

  it("2. usePWAInstall detecta iOS via userAgent", () => {
    const iphoneUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15";
    const androidUA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36";
    const desktopUA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

    expect(checkIsIOS(iphoneUA)).toBe(true);
    expect(checkIsIOS(androidUA)).toBe(false);
    expect(checkIsIOS(desktopUA)).toBe(false);
  });
});
