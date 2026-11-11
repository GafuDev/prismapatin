/**
 * confirm.test.ts — Pruebas unitarias para helpers de confirmación SweetAlert2.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import Swal from "sweetalert2";
import { confirmAction, confirmDanger, confirmWithInput } from "../lib/confirm";

vi.mock("sweetalert2", () => {
  const fireMock = vi.fn();
  const mixinMock = vi.fn().mockReturnValue({ fire: vi.fn() });
  return {
    default: {
      fire: fireMock,
      mixin: mixinMock,
    },
  };
});

describe("confirm.ts — Modales centralizados SweetAlert2", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. confirmAction dispara Swal.fire con estilo y devuelve el resultado booleano", async () => {
    vi.mocked(Swal.fire).mockResolvedValueOnce({
      isConfirmed: true,
      isDenied: false,
      isDismissed: false,
    });

    const result = await confirmAction({
      title: "¿Cerrar sesión?",
      text: "¿Estás seguro?",
    });

    expect(result).toBe(true);
    expect(Swal.fire).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "¿Cerrar sesión?",
        text: "¿Estás seguro?",
        icon: "question",
        showCancelButton: true,
      })
    );

    // Caso cuando se cancela
    vi.mocked(Swal.fire).mockResolvedValueOnce({
      isConfirmed: false,
      isDenied: false,
      isDismissed: true,
    });
    const canceledResult = await confirmAction({ title: "Otra acción" });
    expect(canceledResult).toBe(false);
  });

  it("2. confirmDanger configura icono de advertencia y botón de peligro", async () => {
    vi.mocked(Swal.fire).mockResolvedValueOnce({
      isConfirmed: true,
      isDenied: false,
      isDismissed: false,
    });

    const result = await confirmDanger({
      title: "¿Eliminar patinadora?",
      text: "Acción irreversible",
      confirmButtonText: "Sí, eliminar",
    });

    expect(result).toBe(true);
    expect(Swal.fire).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "¿Eliminar patinadora?",
        text: "Acción irreversible",
        icon: "warning",
        confirmButtonText: "Sí, eliminar",
      })
    );
  });

  it("3. confirmWithInput valida la longitud mínima y retorna el texto ingresado o null", async () => {
    vi.mocked(Swal.fire).mockResolvedValueOnce({
      isConfirmed: true,
      isDenied: false,
      isDismissed: false,
      value: "  Motivo válido  ",
    });

    const result = await confirmWithInput({
      title: "Ocultar publicación",
      inputPlaceholder: "Escribe la razón...",
      minLength: 3,
    });

    expect(result).toBe("Motivo válido");
    expect(Swal.fire).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Ocultar publicación",
        input: "text",
        inputPlaceholder: "Escribe la razón...",
      })
    );

    // Validar inputValidator
    const callArgs = vi.mocked(Swal.fire).mock.calls[0]?.[0] as {
      inputValidator?: (val: string) => string | null;
    };
    expect(callArgs.inputValidator).toBeDefined();
    expect(callArgs.inputValidator?.("ab")).toContain("3 caracteres");
    expect(callArgs.inputValidator?.("válido")).toBeNull();

    // Caso cuando el usuario cancela
    vi.mocked(Swal.fire).mockResolvedValueOnce({
      isConfirmed: false,
      isDenied: false,
      isDismissed: true,
      value: undefined,
    });
    const canceledInput = await confirmWithInput({ title: "Cancelado" });
    expect(canceledInput).toBeNull();
  });
});

