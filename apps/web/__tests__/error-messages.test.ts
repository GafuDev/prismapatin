import { describe, it, expect } from "vitest";
import { mapActionError } from "../lib/error-messages";
import { mapExerciseError } from "../../../packages/exercise/src/components/ExerciseForm";

describe("Mapeo de mensajes de error en español (AUD-026)", () => {
  it("traduce códigos técnicos comunes de Server Actions", () => {
    expect(mapActionError("BAD_REQUEST")).toContain("no son válidos");
    expect(mapActionError("NOT_FOUND")).toContain("no existe");
    expect(mapActionError("FORBIDDEN")).toContain("No tienes permisos");
    expect(mapActionError("UNAUTHORIZED")).toContain("sesión expiró");
    expect(mapActionError("RATE_LIMITED")).toContain("Demasiadas solicitudes");
  });

  it("evita mostrar códigos en MAYUSCULAS_SNAKE no reconocidos", () => {
    expect(mapActionError("UNKNOWN_DB_CODE", "Fallback legible")).toBe("Fallback legible");
  });

  it("preserva mensajes ya redactados en español", () => {
    expect(mapActionError("Ya existe una plantilla con ese nombre")).toBe(
      "Ya existe una plantilla con ese nombre"
    );
  });

  it("mapExerciseError traduce DUPLICATE_NAME, BAD_REQUEST, FORBIDDEN y NOT_FOUND", () => {
    expect(mapExerciseError("DUPLICATE_NAME")).toContain("Ya existe un ejercicio");
    expect(mapExerciseError("BAD_REQUEST")).toContain("no son válidos");
    expect(mapExerciseError("FORBIDDEN")).toContain("No tienes permisos");
    expect(mapExerciseError("NOT_FOUND")).toContain("archivado");
  });
});
