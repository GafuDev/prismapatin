/* eslint-disable no-undef */
/**
/**
 * Service Worker — Prisma Patín
 *
 * Estrategia:
 * - Assets estáticos (_next/static, /icons): Cache-first con revalidación.
 * - Páginas HTML: Network-first con fallback a cache.
 * - API: Network-only (nunca cache, son datos privados).
 * - Manifest: Cache-first.
 *
 * Versión: cambiar CACHE_VERSION al modificar assets importantes.
 */

const CACHE_VERSION = "v2";
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const PAGES_CACHE = `pages-${CACHE_VERSION}`;
const PRIVATE_PATH_PREFIXES = ["/dashboard", "/super-admin", "/auth", "/uploads", "/api"];

function isPrivatePath(pathname) {
    return PRIVATE_PATH_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
}

const STATIC_ASSETS = [
    "/icons/icon-192.png",
    "/icons/icon-512.png",
    "/icons/icon-maskable-512.png",
    "/icons/apple-touch-icon.png",
    "/manifest.webmanifest",
];

// Install: pre-cachear assets críticos
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS))
    );
    self.skipWaiting();
});

// Activate: limpiar caches viejos
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== STATIC_CACHE && key !== PAGES_CACHE)
                    .map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

// Fetch: estrategia por tipo de request
self.addEventListener("fetch", (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Solo GET
    if (request.method !== "GET") return;

    // Solo mismo origen
    if (url.origin !== location.origin) return;

    // API y rutas privadas/autenticadas: network-only (nunca cachear datos o HTML privados)
    if (isPrivatePath(url.pathname)) return;

    // Assets estáticos: cache-first
    if (
        url.pathname.startsWith("/_next/static/") ||
        url.pathname.startsWith("/icons/") ||
        url.pathname === "/manifest.webmanifest"
    ) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) return cached;
                return fetch(request).then((response) => {
                    if (response.status === 200) {
                        const clone = response.clone();
                        caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
                    }
                    return response;
                });
            })
        );
        return;
    }

    // Páginas HTML públicas: network-first con fallback a cache
    if (request.headers.get("accept")?.includes("text/html")) {
        if (isPrivatePath(url.pathname)) return;
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response.status === 200) {
                        const clone = response.clone();
                        caches.open(PAGES_CACHE).then((cache) => cache.put(request, clone));
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
        return;
    }
});

// Push notifications
self.addEventListener("push", (event) => {
  if (!event.data) return;
  let payload = { title: "Prisma Patín", body: "", url: "/dashboard", icon: "/icons/icon-192.png" };
  try {
    payload = { ...payload, ...event.data.json() };
  } catch (error) {
    if (error) {
      payload.body = event.data.text();
    }
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: "/icons/icon-192.png",
      tag: payload.tag,
      data: { url: payload.url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/dashboard";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(url) && "focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "CLEAR_PRIVATE_CACHE") {
    event.waitUntil(
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key === PAGES_CACHE || key.startsWith("pages-"))
            .map((key) => caches.delete(key))
        )
      )
    );
  }
});