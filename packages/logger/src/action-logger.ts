/**
 * action-logger.ts — Higher-order wrapper que envuelve un Server Action con logging estructurado.
 */
import { logger } from "./index";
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
      correlationId,
    });

    try {
      const result = await action(...args);

      logger.info(`[action:end] ${name}`, {
        context: "server-action",
        correlationId,
        data: { durationMs: Date.now() - startedAt },
      });

      return result;
    } catch (error) {
      logger.error(`[action:error] ${name}`, {
        context: "server-action",
        correlationId,
        data: {
          durationMs: Date.now() - startedAt,
          error: error instanceof Error ? error.message : String(error),
        },
      });

      throw new Error("Internal server error");
    }
  };
}
