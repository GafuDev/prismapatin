/**
 * next.config.mjs
 *
 * Carga .env desde la raíz del monorepo y configura Next.js.
 * La validación de env se hace en `instrumentation.ts` (runtime), NO aquí.
 * Motivo: Node no puede importar archivos .ts directamente durante el build,
 * lo que rompía `npm run build` en Docker (bug latente desde Fase 1).
 */
import envPkg from "@next/env";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const { loadEnvConfig } = envPkg;

// Carga .env desde la raíz del monorepo (2 niveles arriba de apps/web/)
const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
loadEnvConfig(rootDir, false, undefined, true);

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false
  },
  transpilePackages: ["@repo/auth", "@repo/db", "@repo/logger", "@repo/types", "@repo/exercise"],
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384]
  },
  experimental: {
    optimizeCss: true,
    serverActions: {
      bodySizeLimit: "15mb"
    },
    staleTimes: {
      dynamic: 0,
      static: 30
    }
  }
};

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