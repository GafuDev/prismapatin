const ACTION_ERROR_MAP: Record<string, string> = {
  BAD_REQUEST: "Los datos ingresados no son válidos. Revisa los campos e inténtalo de nuevo.",
  NOT_FOUND: "El registro solicitado no existe o ya fue eliminado.",
  FORBIDDEN: "No tienes permisos para realizar esta acción.",
  UNAUTHORIZED: "Tu sesión expiró. Inicia sesión nuevamente.",
  CONFLICT: "Ya existe un registro equivalente con esos datos.",
  DUPLICATE_NAME: "Ya existe un registro con ese nombre.",
  RATE_LIMITED: "Demasiadas solicitudes. Espera un momento antes de intentar de nuevo.",
  PLAN_LIMIT_REACHED: "Alcanzaste el límite de tu plan actual.",
  INTERNAL_ERROR: "Ocurrió un error interno. Inténtalo nuevamente.",
};

/**
 * Traduce códigos de error técnicos devueltos por Server Actions a mensajes
 * claros en español para el usuario final. Si recibe un mensaje legible que
 * no corresponde a un código conocido, lo conserva.
 */
export function mapActionError(
  error?: string | null,
  fallback = "Ocurrió un error inesperado. Inténtalo nuevamente."
): string {
  if (!error) return fallback;
  const trimmed = error.trim();
  if (!trimmed) return fallback;
  const mapped = ACTION_ERROR_MAP[trimmed];
  if (mapped) return mapped;
  if (/^[A-Z0-9_]{3,}$/.test(trimmed)) return fallback;
  return trimmed;
}
