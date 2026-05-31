type LogLevel = "error" | "info";
type LogContext = Record<string, unknown>;

function normalizeError(error: unknown): LogContext {
  try {
    if (error instanceof Error) return { message: error.message, stack: error.stack };
    return { message: String(error) };
  } catch {
    return { message: "Unknown logging error" };
  }
}

function writeLog(level: LogLevel, message: string, context: LogContext = {}): void {
  try {
    const tenantId = typeof context.tenantId === "string" ? context.tenantId : null;
    const entry = { ...context, level, message, tenantId, timestamp: new Date().toISOString() };
    // Se usa JSON porque los contenedores y APM pueden indexar campos sin parsing fragil.
    safeWrite(level, `${JSON.stringify(entry)}\n`);
  } catch {
    safeWrite("error", '{"level":"error","message":"Logger failed"}\n');
  }
}

function safeWrite(level: LogLevel, line: string): void {
  try {
    const stream =
      typeof process === "undefined" ? undefined : process[level === "error" ? "stderr" : "stdout"];
    if (stream?.write) stream.write(line);
  } catch {
    return;
  }
}

export const logger = {
  error(message: string, error: unknown, context: LogContext = {}): void {
    writeLog("error", message, { ...context, error: normalizeError(error) });
  },
  info(message: string, context: LogContext = {}): void {
    writeLog("info", message, context);
  }
};
