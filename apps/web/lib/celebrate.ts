/**
 * celebrate.ts — Animaciones de confetti para celebraciones de logros y niveles.
 */
import confetti from "canvas-confetti";

export const GLIDE_COLORS = ["#F472B6", "#A78BFA", "#FBBF24", "#F8FAFC"];

function isClient(): boolean {
  return typeof window !== "undefined" || process.env.NODE_ENV === "test";
}

export function safeConfetti(opts: confetti.Options): void {
  if (!isClient()) return;
  try {
    void confetti({ zIndex: 9999, ...opts });
  } catch {
    // CSP o canvas no disponible — degradación elegante
  }
}

// Dispara 3 ráfagas de confetti para celebrar subida de nivel
export function celebrateLevelUp(): void {
  safeConfetti({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors: GLIDE_COLORS });
  setTimeout(() => {
    safeConfetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0 }, colors: GLIDE_COLORS });
  }, 250);
  setTimeout(() => {
    safeConfetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1 }, colors: GLIDE_COLORS });
  }, 400);
}

// Dispara una ráfaga de confetti al desbloquear una insignia
export function celebrateBadge(): void {
  safeConfetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, colors: GLIDE_COLORS });
}

// Dispara confetti con tonos fuego/festejo para rachas importantes
export function celebrateStreak(): void {
  safeConfetti({
    particleCount: 50,
    spread: 100,
    origin: { y: 0.5 },
    colors: ["#F472B6", "#EF4444", "#FBBF24"],
  });
}
