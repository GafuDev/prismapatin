/**
 * confirm.ts — Helper centralizado para modales y alertas con SweetAlert2.
 *
 * Provee modales con diseño consistente (Glide) y toasts para feedback visual.
 */
import Swal from "sweetalert2";

export interface ConfirmOptions {
  title: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
}

export interface ConfirmInputOptions {
  title: string;
  text?: string;
  inputPlaceholder?: string;
  minLength?: number;
  confirmButtonText?: string;
  cancelButtonText?: string;
}

const BASE_POPUP_CLASS = "rounded-2xl shadow-xl border border-slate-100";
const BASE_CANCEL_CLASS =
  "px-4 py-2 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 font-medium transition";

// Verifica entorno cliente o entorno de tests para ejecución segura
function isClient(): boolean {
  return typeof window !== "undefined" || process.env.NODE_ENV === "test";
}

// Modal de confirmación estándar con estilo Glide (rosado)
export async function confirmAction(opts: ConfirmOptions): Promise<boolean> {
  if (!isClient()) return false;
  const result = await Swal.fire({
    title: opts.title,
    text: opts.text,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: opts.confirmButtonText ?? "Confirmar",
    cancelButtonText: opts.cancelButtonText ?? "Cancelar",
    buttonsStyling: false,
    customClass: {
      popup: BASE_POPUP_CLASS,
      confirmButton:
        "px-4 py-2 rounded-xl text-white font-medium transition bg-pink-500 hover:bg-pink-600 mr-3",
      cancelButton: BASE_CANCEL_CLASS,
    },
  });
  return Boolean(result.isConfirmed);
}

// Modal de confirmación para acciones destructivas (botón rojo)
export async function confirmDanger(opts: ConfirmOptions): Promise<boolean> {
  if (!isClient()) return false;
  const result = await Swal.fire({
    title: opts.title,
    text: opts.text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: opts.confirmButtonText ?? "Eliminar",
    cancelButtonText: opts.cancelButtonText ?? "Cancelar",
    buttonsStyling: false,
    customClass: {
      popup: BASE_POPUP_CLASS,
      confirmButton:
        "px-4 py-2 rounded-xl text-white font-medium transition bg-red-500 hover:bg-red-600 mr-3",
      cancelButton: BASE_CANCEL_CLASS,
    },
  });
  return Boolean(result.isConfirmed);
}

// Modal de confirmación con campo de entrada de texto
export async function confirmWithInput(
  opts: ConfirmInputOptions
): Promise<string | null> {
  if (!isClient()) return null;
  const result = await Swal.fire({
    title: opts.title,
    text: opts.text,
    input: "text",
    inputPlaceholder: opts.inputPlaceholder,
    showCancelButton: true,
    confirmButtonText: opts.confirmButtonText ?? "Aceptar",
    cancelButtonText: opts.cancelButtonText ?? "Cancelar",
    buttonsStyling: false,
    customClass: {
      popup: BASE_POPUP_CLASS,
      confirmButton:
        "px-4 py-2 rounded-xl text-white font-medium transition bg-pink-500 hover:bg-pink-600 mr-3",
      cancelButton: BASE_CANCEL_CLASS,
    },
    inputValidator: (value) => {
      const min = opts.minLength ?? 1;
      if (!value || value.trim().length < min) {
        return `Debes ingresar al menos ${min} caracteres`;
      }
      return null;
    },
  });
  return result.isConfirmed && typeof result.value === "string"
    ? result.value.trim()
    : null;
}

// Helper interno para instanciar toasts no bloqueantes
function getToastInstance() {
  return Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });
}

// Muestra notificación toast de éxito
export async function toastSuccess(message: string): Promise<void> {
  if (!isClient()) return;
  await getToastInstance().fire({ icon: "success", title: message });
}

// Muestra notificación toast de error
export async function toastError(message: string): Promise<void> {
  if (!isClient()) return;
  await getToastInstance().fire({ icon: "error", title: message });
}

// Muestra notificación toast informativa
export async function toastInfo(message: string): Promise<void> {
  if (!isClient()) return;
  await getToastInstance().fire({ icon: "info", title: message });
}

export interface PlanLimitReachedOptions {
  message: string;
  used?: number;
  limit?: number;
}

// Modal informativo cuando se alcanza un límite de plan
export async function showPlanLimitReached(opts: PlanLimitReachedOptions): Promise<void> {
  if (!isClient()) return;
  const usageText =
    opts.used !== undefined && opts.limit !== undefined
      ? `<p class="text-sm text-slate-500 mt-2">Usados: <strong>${opts.used}</strong> de <strong>${opts.limit}</strong></p>`
      : "";
  await Swal.fire({
    icon: "warning",
    title: "Límite de plan alcanzado",
    html: `<p>${opts.message}</p>${usageText}<p class="mt-4 text-sm">Contacta a Prisma Patín para actualizar tu plan.</p>`,
    confirmButtonText: "Entendido",
    customClass: {
      confirmButton: "px-6 py-2 rounded-xl bg-[var(--brand-primary)] text-white font-bold",
    },
    buttonsStyling: false,
  });
}

