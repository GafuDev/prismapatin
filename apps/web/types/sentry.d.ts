/**
 * Tipos de conveniencia para @sentry/nextjs.
 * Permite tipado estricto en sentry.client.config.ts y sentry.server.config.ts
 * tanto en entornos locales con el paquete instalado como en entornos sin red.
 */
declare module "@sentry/nextjs" {
  export interface ErrorEvent {
    message?: string;
    user?: {
      id?: string;
      email?: string;
      username?: string;
      ip_address?: string;
      [key: string]: unknown;
    };
    tags?: Record<string, string | number | boolean>;
    [key: string]: unknown;
  }

  export interface SentryOptions {
    dsn?: string;
    tunnel?: string;
    tracesSampleRate?: number;
    beforeSend?: (event: ErrorEvent) => ErrorEvent | null;
    [key: string]: unknown;
  }

  export function init(options: SentryOptions): void;
  export function withSentryConfig<T>(config: T, options?: Record<string, unknown>): T;
}

