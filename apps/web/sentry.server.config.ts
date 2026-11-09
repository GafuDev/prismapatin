/**
 * sentry.server.config.ts
 *
 * Configuración de Sentry para el servidor (Node.js runtime).
 * Notifica a Slack/Email ante errores no controlados en producción.
 */
import type { ErrorEvent } from "@sentry/nextjs";
import { scrubSentryEvent, type SentryScrubbableEvent } from "./lib/sentry-utils";
import { sendAlert } from "./lib/alerting";

// Extrae el mensaje de error o excepción desde el evento de Sentry
function extractErrorMessage(event: ErrorEvent): string {
  if (typeof event.message === "string" && event.message.trim().length > 0) {
    return event.message;
  }
  const exc = event.exception as { values?: Array<{ value?: string }> } | undefined;
  return exc?.values?.[0]?.value || "Unhandled Server Error";
}

// Procesa eventos de Sentry y dispara alertas críticas en producción
function handleServerBeforeSend(event: ErrorEvent): ErrorEvent {
  if (process.env.NODE_ENV === "production" && event.level === "error") {
    const message = extractErrorMessage(event);
    void sendAlert({
      title: "Sentry Server Error",
      message,
      level: "error",
      context: { eventId: event.event_id },
    }).catch(() => {});
  }
  return scrubSentryEvent(event as SentryScrubbableEvent) as ErrorEvent;
}

// Inicializa el SDK de Sentry en el entorno del servidor
async function initServerSentry(): Promise<void> {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  try {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      beforeSend: handleServerBeforeSend,
    });
  } catch {
    // Sentry no disponible en runtime
  }
}

void initServerSentry();
