/**
 * @repo/logger — Structured JSON logger v2
 *
 * Emits JSON lines with: level, timestamp, context, correlationId, message, data.
 * - debug suppressed in production.
 * - No Prisma internals leaked: stack trace stripped in production.
 * - Backward compatible: existing (msg, error, ctx) call sites still work.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogPayload {
  message: string;
  context?: string;
  correlationId?: string;
  data?: Record<string, unknown>;
}

type LogContext = Record<string, unknown>;

const IS_PROD =
  typeof process !== "undefined" && process.env.NODE_ENV === "production";

function normalizeError(error: unknown): Record<string, unknown> {
  try {
    if (error instanceof Error) {
      return IS_PROD
        ? { message: error.message }
        : { message: error.message, stack: error.stack };
    }
    return { message: String(error) };
  } catch {
    return { message: "Unknown logging error" };
  }
}

function writeLog(
  level: LogLevel,
  message: string,
  extra: Partial<LogPayload> & LogContext = {}
): void {
  if (level === "debug" && IS_PROD) return;

  try {
    const { context, correlationId, data, ...rest } = extra;
    const entry: Record<string, unknown> = {
      level,
      timestamp: new Date().toISOString(),
      message,
      ...(context ? { context } : {}),
      ...(correlationId ? { correlationId } : {}),
      ...(data ? { data } : {}),
      ...rest
    };

    const line = `${JSON.stringify(entry)}\n`;
    safeWrite(level, line);
  } catch {
    safeWrite("error", '{"level":"error","message":"Logger internal failure"}\n');
  }
}

function safeWrite(level: LogLevel, line: string): void {
  try {
    if (typeof process === "undefined") return;
    const stream = level === "error" ? process.stderr : process.stdout;
    if (stream?.write) stream.write(line);
  } catch {
    /* intentionally silent */
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

function logError(
  message: string,
  payloadOrError?: (Partial<LogPayload> & LogContext) | unknown,
  ctx?: LogContext
): void {
  // Detect legacy call: second arg is an Error instance or a primitive
  const isLegacy =
    payloadOrError instanceof Error ||
    (payloadOrError !== null &&
      typeof payloadOrError !== "object") ||
    payloadOrError === null ||
    payloadOrError === undefined;

  if (isLegacy) {
    writeLog("error", message, {
      ...(ctx ?? {}),
      error: normalizeError(payloadOrError)
    });
  } else {
    writeLog("error", message, (payloadOrError as Partial<LogPayload> & LogContext) ?? {});
  }
}

export const logger = {
  debug(message: string, payload: Partial<LogPayload> & LogContext = {}): void {
    writeLog("debug", message, payload);
  },

  info(message: string, payload: Partial<LogPayload> & LogContext = {}): void {
    writeLog("info", message, payload);
  },

  warn(message: string, payload: Partial<LogPayload> & LogContext = {}): void {
    writeLog("warn", message, payload);
  },

  error(
    message: string,
    payloadOrError?: (Partial<LogPayload> & LogContext) | unknown,
    ctx?: LogContext
  ): void {
    logError(message, payloadOrError, ctx);
  }
};
