/**
 * Solicita al Service Worker limpiar caches de páginas y elimina cualquier
 * cache `pages-*` residual desde CacheStorage antes de cerrar sesión.
 */
export async function clearPrivateSwCache(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    if ("serviceWorker" in navigator) {
      const controller = navigator.serviceWorker.controller;
      if (controller) {
        controller.postMessage({ type: "CLEAR_PRIVATE_CACHE" });
      } else {
        const registration = await navigator.serviceWorker.getRegistration();
        registration?.active?.postMessage({ type: "CLEAR_PRIVATE_CACHE" });
      }
    }
    if ("caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith("pages-"))
          .map((k) => window.caches.delete(k))
      );
    }
  } catch {
    // No bloquear logout si el navegador restringe Service Worker o CacheStorage
  }
}
