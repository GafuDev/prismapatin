/**
 * lib/action-logger.ts
 *
 * Higher-order wrapper que envuelve un Server Action con logging estructurado.
 * - Registra inicio/fin de la accion con nombre, duracion y correlationId.
 * - Captura errores SIN exponer trazas de Prisma al cliente.
 * - El error relanzado es generico; el detalle queda solo en los logs del servidor.
 *
 * USO:
 *   export const myAction = withActionLogging("myAction", async (input) => { ... });
 */

import { logger } from "@repo/logger";
import { getCorrelationId } from "./correlation";

export function withActionLogging<TArgs extends unknown[], TResult>(
  name: string,
  action: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<TResult> {
  return async (...args: TArgs): Promise<TResult> => {
    const correlationId = getCorrelationId();
    const startedAt = Date.now();

    logger.info(`[action:start] ${name}`, {
      context: "server-action",
      correlationId
    });

    try {
      const result = await action(...args);

      logger.info(`[action:end] ${name}`, {
        context: "server-action",
        correlationId,
        data: { durationMs: Date.now() - startedAt }
      });

      return result;
    } catch (error) {
      logger.error(`[action:error] ${name}`, {
        context: "server-action",
        correlationId,
        data: {
          durationMs: Date.now() - startedAt,
          // Solo el mensaje, nunca el stack en prod
          error: error instanceof Error ? error.message : String(error)
        }
      });

      // Relanzar un error generico sin detalles de BD
      throw new Error("Internal server error");
    }
  };
}

