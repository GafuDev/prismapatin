/**
 * frames.ts — Definición y estilos de marcos de avatar desbloqueables.
 */

export type FrameStyleKey =
  | "none"
  | "bronze"
  | "silver"
  | "gold"
  | "prismatic"
  | "prisma"
  | "perseverance";

export interface FrameStyle {
  key: FrameStyleKey;
  label: string;
  wrapperClass: string;
  innerClass: string;
  animated: boolean;
}

export const FRAME_STYLES: Record<FrameStyleKey, FrameStyle> = {
  none: {
    key: "none",
    label: "Sin Marco",
    wrapperClass: "",
    innerClass: "",
    animated: false,
  },
  bronze: {
    key: "bronze",
    label: "Marco Bronce",
    wrapperClass:
      "p-1 rounded-full bg-linear-to-tr from-amber-700 via-amber-500 to-amber-200 shadow-md",
    innerClass: "rounded-full bg-white p-0.5",
    animated: false,
  },
  silver: {
    key: "silver",
    label: "Marco Plata",
    wrapperClass:
      "p-1 rounded-full bg-linear-to-tr from-slate-500 via-slate-300 to-slate-100 shadow-md",
    innerClass: "rounded-full bg-white p-0.5",
    animated: false,
  },
  gold: {
    key: "gold",
    label: "Marco Oro",
    wrapperClass:
      "p-1 rounded-full bg-linear-to-tr from-amber-500 via-yellow-300 to-amber-200 shadow-lg",
    innerClass: "rounded-full bg-white p-0.5",
    animated: false,
  },
  prismatic: {
    key: "prismatic",
    label: "Marco Prismático",
    wrapperClass:
      "p-1.5 rounded-full bg-linear-to-r from-red-500 via-purple-500 via-blue-500 to-pink-500 shadow-xl frame-animated",
    innerClass: "rounded-full bg-white p-0.5",
    animated: true,
  },
  prisma: {
    key: "prisma",
    label: "Marco Prisma",
    wrapperClass:
      "p-1.5 rounded-full bg-linear-to-tr from-indigo-600 via-pink-500 to-cyan-400 shadow-xl frame-animated",
    innerClass: "rounded-full bg-white p-0.5",
    animated: true,
  },
  perseverance: {
    key: "perseverance",
    label: "Marco Perseverancia",
    wrapperClass:
      "p-1.5 rounded-full bg-linear-to-tr from-emerald-600 via-teal-400 to-lime-300 shadow-lg",
    innerClass: "rounded-full bg-white p-0.5",
    animated: false,
  },
};

/**
 * Obtiene la configuración de estilo para una key de marco dada.
 * Si la key no existe o es nula, retorna el estilo por defecto "none".
 */
export function getFrameStyle(key?: string | null): FrameStyle {
  if (!key) return FRAME_STYLES.none;
  const style = FRAME_STYLES[key as FrameStyleKey];
  return style ?? FRAME_STYLES.none;
}
