/**
 * next.config.mjs
 *
 * Carga y valida env ANTES de cualquier otra cosa.
 *
 * IMPORTANTE: `next dev`/`next start` buscan `.env` en `apps/web/`, pero
 * nuestro `.env` vive en la raíz del monorepo (junto a docker-compose.yml).
 * Por eso forzamos `loadEnvConfig()` apuntando a la raíz ANTES de importar
 * `env.ts`, para que Zod vea los valores reales y no falle en boot.
 *
 * NOTA: `loadEnvConfig` tiene una caché interna que ignora el directorio
 * si ya fue llamada por Next.js. Usamos `forceReload: true` (4to argumento)
 * para evitar este bug documentado en https://github.com/vercel/next.js/issues/92040
 */
import envPkg from "@next/env";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const { loadEnvConfig } = envPkg;

// 1. Cargar .env desde la raíz del monorepo (2 niveles arriba de next.config.mjs)
const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Forzamos la recarga para evadir la caché interna de Next.js
loadEnvConfig(rootDir, false, undefined, true);

// 2. Validar env con Zod (si falla, aborta el proceso con mensaje claro)
await import("./env.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false
  },
  transpilePackages: ["@repo/auth", "@repo/db", "@repo/logger", "@repo/types"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384]
  },
  experimental: {
    // Optimizacion de fuentes inline en produccion (reduce LCP)
    optimizeCss: true
  }
};

// Configuración de Sentry (Fase 2.5) con fallback seguro
let finalConfig = nextConfig;
try {
  const { withSentryConfig } = await import("@sentry/nextjs");
  finalConfig = withSentryConfig(nextConfig, {
    silent: true,
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    widenClientFileUpload: true,
    tunnelRoute: "/api/sentry-tunnel",
    hideSourceMaps: true,
    disableLogger: true
  });
} catch {
  // Sentry no instalado o deshabilitado en este entorno
}

export default finalConfig;