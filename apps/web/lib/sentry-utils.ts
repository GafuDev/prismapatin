/**
 * lib/sentry-utils.ts
 *
 * Utilidades compartidas de Sentry (scrubbing y tipos).
 * Extraído de sentry.client.config.ts para evitar que el servidor
 * importe el archivo del cliente e inicialice Sentry en el navegador por error.
 */
import { getCorrelationId } from "./correlation";

export interface SentryScrubbableEvent {
  message?: string;
  user?: {
    id?: string;
    email?: string;
    username?: string;
    ip_address?: string;
    [key: string]: unknown;
  };
  tags?: Record<string, string | number | boolean>;
  extra?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Filtro estricto de PII: elimina datos de menores y datos personales sensibles.
 */
export function scrubSentryEvent<T extends SentryScrubbableEvent>(event: T): T {
  // 1. Eliminar datos de usuario identificables
  if (event.user) {
    delete event.user.email;
    delete event.user.username;
    delete event.user.ip_address;
  }

  // 2. Ofuscar correos electrónicos en el mensaje
  if (typeof event.message === "string") {
    event.message = event.message.replace(
      /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g,
      "[REDACTED_EMAIL]"
    );
  }

  // 3. Inyectar correlationId para trazabilidad con backend
  event.tags = {
    ...event.tags,
    correlationId: getCorrelationId()
  };

  return event;
}