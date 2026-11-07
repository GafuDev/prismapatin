/**
 * action-logger-wrapper.test.ts — Tests para withActionLogging.
 *
 * Valida los 5 casos requeridos por la Fase 2:
 * 1. correlationId: propaga el ID activo desde runWithCorrelationId.
 * 2. log de éxito: registra inicio, fin y retorna el valor de la acción.
 * 3. captura sin fuga: sanitiza el error hacia el cliente sin filtrar detalles de BD.
 * 4. duración: calcula y registra durationMs >= 0.
 * 5. fallback anónimo: usa 'no-correlation-id' si se invoca fuera de contexto.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { withActionLogging } from "../lib/action-logger";
import { runWithCorrelationId } from "../lib/correlation";
import { logger } from "@repo/logger";

describe("withActionLogging — Observabilidad en Server Actions", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("1. correlationId — propaga el ID activo desde el contexto", async () => {
    const infoSpy = vi.spyOn(logger, "info").mockImplementation(() => {});
    const customId = "corr-test-12345";

    const testAction = withActionLogging("testAction", async () => {
      return { success: true };
    });

    await runWithCorrelationId(customId, async () => {
      await testAction();
    });

    expect(infoSpy).toHaveBeenCalledWith(
      "[action:start] testAction",
      expect.objectContaining({ correlationId: customId })
    );
    expect(infoSpy).toHaveBeenCalledWith(
      "[action:end] testAction",
      expect.objectContaining({ correlationId: customId })
    );
  });

  it("2. log de éxito — registra inicio y fin y retorna el resultado de la función", async () => {
    const infoSpy = vi.spyOn(logger, "info").mockImplementation(() => {});

    const multiply = withActionLogging("multiply", async (a: number, b: number) => {
      return a * b;
    });

    const result = await multiply(6, 7);

    expect(result).toBe(42);
    expect(infoSpy).toHaveBeenCalledWith(
      "[action:start] multiply",
      expect.objectContaining({ context: "server-action" })
    );
    expect(infoSpy).toHaveBeenCalledWith(
      "[action:end] multiply",
      expect.objectContaining({ context: "server-action" })
    );
  });

  it("3. captura sin fuga — sanitiza el error al cliente sin exponer internals de BD", async () => {
    const errorSpy = vi.spyOn(logger, "error").mockImplementation(() => {});
    vi.spyOn(logger, "info").mockImplementation(() => {});

    const sensitiveErrorAction = withActionLogging("dbQueryAction", async () => {
      throw new Error("PrismaClientKnownRequestError: Table 'users' does not exist in schema");
    });

    // Debe relanzar 'Internal server error' genérico
    await expect(sensitiveErrorAction()).rejects.toThrow("Internal server error");

    // El logger sí debe haber registrado el mensaje sensible para debugging interno
    expect(errorSpy).toHaveBeenCalledWith(
      "[action:error] dbQueryAction",
      expect.objectContaining({
        context: "server-action",
        data: expect.objectContaining({
          error: "PrismaClientKnownRequestError: Table 'users' does not exist in schema"
        })
      })
    );
  });

  it("4. duración — registra durationMs >= 0 en metadata de fin", async () => {
    const infoSpy = vi.spyOn(logger, "info").mockImplementation(() => {});

    const timedAction = withActionLogging("timedAction", async () => {
      await new Promise((r) => setTimeout(r, 10));
      return "done";
    });

    await timedAction();

    expect(infoSpy).toHaveBeenCalledWith(
      "[action:end] timedAction",
      expect.objectContaining({
        data: expect.objectContaining({
          durationMs: expect.any(Number)
        })
      })
    );

    const callArgs = infoSpy.mock.calls.find((call) => call[0] === "[action:end] timedAction");
    expect(callArgs?.[1]?.data?.durationMs).toBeGreaterThanOrEqual(10);
  });

  it("5. fallback anónimo — usa 'no-correlation-id' fuera de contexto instrumentado", async () => {
    const infoSpy = vi.spyOn(logger, "info").mockImplementation(() => {});

    const standaloneAction = withActionLogging("standaloneAction", async () => "ok");

    await standaloneAction();

    expect(infoSpy).toHaveBeenCalledWith(
      "[action:start] standaloneAction",
      expect.objectContaining({ correlationId: "no-correlation-id" })
    );
    expect(infoSpy).toHaveBeenCalledWith(
      "[action:end] standaloneAction",
      expect.objectContaining({ correlationId: "no-correlation-id" })
    );
  });
});

