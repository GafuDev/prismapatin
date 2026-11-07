/**
 * sentry.client.config.ts
 *
 * Configuración de Sentry para el cliente (navegador).
 * Importa utilidades desde lib/sentry-utils.ts para evitar dependencias circulares.
 */
import type { ErrorEvent } from "@sentry/nextjs";
import { scrubSentryEvent, type SentryScrubbableEvent } from "./lib/sentry-utils";

async function initClientSentry(): Promise<void> {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;
  if (!dsn) return;

  try {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tunnel: "/api/sentry-tunnel",
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      beforeSend(event: ErrorEvent) {
        return scrubSentryEvent(event as SentryScrubbableEvent) as ErrorEvent;
      }
    });
  } catch {
    // Sentry no instalado o deshabilitado en este entorno
  }
}

void initClientSentry();