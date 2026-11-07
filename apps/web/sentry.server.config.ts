/**
 * sentry.server.config.ts
 *
 * Configuración de Sentry para el servidor (Node.js runtime).
 * Importa utilidades desde lib/sentry-utils.ts para evitar inicializar el cliente en el servidor.
 */
import type { ErrorEvent } from "@sentry/nextjs";
import { scrubSentryEvent, type SentryScrubbableEvent } from "./lib/sentry-utils";

async function initServerSentry(): Promise<void> {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  try {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      beforeSend(event: ErrorEvent) {
        return scrubSentryEvent(event as SentryScrubbableEvent) as ErrorEvent;
      }
    });
  } catch {
    // Sentry no disponible en runtime
  }
}

void initServerSentry();