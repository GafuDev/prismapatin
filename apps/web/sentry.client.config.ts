/**
 * sentry.client.config.ts
 *
 * Configuración de Sentry para el cliente (navegador).
 * Notifica errores no controlados en producción via alerting proxy.
 */
import type { ErrorEvent } from "@sentry/nextjs";
import { scrubSentryEvent, type SentryScrubbableEvent } from "./lib/sentry-utils";

// Procesa eventos de Sentry en el navegador y notifica errores con fire-and-forget
function handleClientBeforeSend(event: ErrorEvent): ErrorEvent {
  if (event.level === "error" && typeof window !== "undefined") {
    // Fire-and-forget: si falla, no rompe Sentry ni la app
    void fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Sentry Client Error",
        message: event.message || "Unhandled Client Error",
        level: event.level,
        context: { correlationId: event.tags?.correlationId },
      }),
      keepalive: true, // crítico: sobrevive si la página se cierra
    }).catch(() => {
      // Silencioso: el error ya se está enviando a Sentry
    });
  }
  return scrubSentryEvent(event as SentryScrubbableEvent) as ErrorEvent;
}

// Inicializa el SDK de Sentry en el navegador
async function initClientSentry(): Promise<void> {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;
  if (!dsn) return;

  try {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tunnel: "/api/sentry-tunnel",
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      beforeSend: handleClientBeforeSend,
    });
  } catch {
    // Sentry no instalado o deshabilitado en este entorno
  }
}

void initClientSentry();
