/**
 * utils.ts — Utilidades generales de estilos y clases.
 */

// Combina clases condicionales de Tailwind / CSS sin dependencias externas
export function cn(...inputs: (string | boolean | undefined | null)[]): string {
  return inputs.filter(Boolean).join(" ");
}

