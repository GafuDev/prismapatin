import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

describe("Service Worker privacidad y purga en logout (AUD-014)", () => {
  it("sube CACHE_VERSION y evita cachear rutas privadas autenticadas", () => {
    const swPath = path.resolve(__dirname, "../public/sw.js");
    const swCode = fs.readFileSync(swPath, "utf8");

    expect(swCode).toContain('const CACHE_VERSION = "v2"');
    expect(swCode).toContain("/dashboard");
    expect(swCode).toContain("/super-admin");
    expect(swCode).toContain("CLEAR_PRIVATE_CACHE");

    const listeners: Record<string, (event: unknown) => void> = {};
    const deletedCaches: string[] = [];
    const openedCaches: string[] = [];

    const context = {
      location: { origin: "https://prismapatin.cl" },
      URL,
      self: {
        addEventListener: (type: string, fn: (event: unknown) => void) => {
          listeners[type] = fn;
        },
        clients: { claim: vi.fn() },
        skipWaiting: vi.fn(),
        registration: { showNotification: vi.fn() },
      },
      caches: {
        keys: vi.fn(async () => ["static-v2", "pages-v2", "pages-v1"]),
        delete: vi.fn(async (k: string) => {
          deletedCaches.push(k);
          return true;
        }),
        open: vi.fn(async (name: string) => {
          openedCaches.push(name);
          return { put: vi.fn() };
        }),
        match: vi.fn(async () => undefined),
      },
      fetch: vi.fn(async () => ({ status: 200, clone: () => ({}) })),
      clients: { matchAll: vi.fn(async () => []) },
    };

    vm.runInNewContext(swCode, context);

    const dashboardEvent = {
      request: {
        url: "https://prismapatin.cl/dashboard/members",
        method: "GET",
        headers: { get: () => "text/html" },
      },
      respondWith: vi.fn(),
    };
    listeners.fetch?.(dashboardEvent);
    expect(dashboardEvent.respondWith).not.toHaveBeenCalled();

    const superAdminEvent = {
      request: {
        url: "https://prismapatin.cl/super-admin",
        method: "GET",
        headers: { get: () => "text/html" },
      },
      respondWith: vi.fn(),
    };
    listeners.fetch?.(superAdminEvent);
    expect(superAdminEvent.respondWith).not.toHaveBeenCalled();

    const uploadsEvent = {
      request: {
        url: "https://prismapatin.cl/uploads/members/avatar.webp",
        method: "GET",
        headers: { get: () => "*/*" },
      },
      respondWith: vi.fn(),
    };
    listeners.fetch?.(uploadsEvent);
    expect(uploadsEvent.respondWith).not.toHaveBeenCalled();

    const publicEvent = {
      request: {
        url: "https://prismapatin.cl/",
        method: "GET",
        headers: { get: () => "text/html" },
      },
      respondWith: vi.fn(),
    };
    listeners.fetch?.(publicEvent);
    expect(publicEvent.respondWith).toHaveBeenCalledTimes(1);

    let clearPromise: Promise<unknown> | undefined;
    listeners.message?.({
      data: { type: "CLEAR_PRIVATE_CACHE" },
      waitUntil: (p: Promise<unknown>) => {
        clearPromise = p;
      },
    });
    expect(clearPromise).toBeDefined();
    return clearPromise?.then(() => {
      expect(deletedCaches).toEqual(["pages-v2", "pages-v1"]);
      expect(deletedCaches).not.toContain("static-v2");
      expect(openedCaches).toEqual(["pages-v2"]);
    });
  });
});
