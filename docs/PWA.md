# Diagnóstico y configuración PWA — Prisma Patín

## Diagnóstico inicial (A2)
- **Bug 1 (`apps/web/app/layout.tsx`):** faltaba `<link rel="manifest" href="/manifest.webmanifest">` y `metadata.manifest`, impidiendo el descubrimiento automático del manifest.
- **Bug 2 (`apps/web/public/icons/icon-192.png`):** el archivo declarado como `192x192` en `manifest.ts` medía en realidad `512x512` (mismatch rechazado por Chromium WebAPK).
- **Bug 3 (`apps/web/app/manifest.ts`):** `start_url` apuntaba a `/dashboard` (ruta privada excluida de `PAGES_CACHE` en `sw.js` que redirige `307` sin sesión), en lugar de `/`.
- **Correcto desde base:** `sw.js` (`v2`, `install`/`activate`/`fetch`), `ServiceWorkerRegister.tsx`, `usePWAInstall` (`beforeinstallprompt`), `InstallPWAButton.tsx`, `display: "standalone"`, `scope: "/"`, `theme_color` y `background_color`.

## Cambios aplicados
- `apps/web/app/layout.tsx`: añadido `manifest: "/manifest.webmanifest"` y `<link rel="manifest" href="/manifest.webmanifest" />`.
- `apps/web/app/manifest.ts`: `start_url: "/"`, `scope: "/"`, `display: "standalone"`.
- `apps/web/public/icons/icon-192.png`: redimensionado a `192x192` reales con `sharp`.
- `apps/web/__tests__/pwa-install.test.ts`: verificadas dimensiones reales PNG, `start_url: "/"` y enlace en `layout.tsx`.

## Requisito HTTPS en producción
- En entorno local Docker sobre HTTP plano (p. ej. IP LAN o `:8080`), el navegador **no** habilita la instalación PWA completa fuera de `localhost`/`127.0.0.1`.
- En el VPS con **Caddy + HTTPS válido** (`https://prismapatin.cl`), `/manifest.webmanifest` (`Content-Type: application/manifest+json`) y `/sw.js` (`scope: "/"`) cumplen los requisitos de instalabilidad.
