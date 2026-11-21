/**
 * celebrate.ts — Animaciones de confetti para celebraciones de logros y niveles.
 */
import confetti from "canvas-confetti";

export const GLIDE_COLORS = ["#F472B6", "#A78BFA", "#FBBF24", "#F8FAFC"];

function isClient(): boolean {
  return typeof window !== "undefined" || process.env.NODE_ENV === "test";
}

// Dispara 3 ráfagas de confetti para celebrar subida de nivel
export function celebrateLevelUp(): void {
  if (!isClient()) return;
  try {
    confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 }, colors: GLIDE_COLORS, zIndex: 9999 });
    setTimeout(() => {
      try {
        confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0 }, colors: GLIDE_COLORS, zIndex: 9999 });
      } catch (err) {
        void err;
      }
    }, 250);
    setTimeout(() => {
      try {
        confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1 }, colors: GLIDE_COLORS, zIndex: 9999 });
      } catch (err) {
        void err;
      }
    }, 400);
  } catch (err) {
    void err;
  }
}

// Dispara una ráfaga de confetti al desbloquear una insignia
export function celebrateBadge(): void {
  if (!isClient()) return;
  try {
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, colors: GLIDE_COLORS, zIndex: 9999 });
  } catch (err) {
    void err;
  }
}

// Dispara confetti con tonos fuego/festejo para rachas importantes
export function celebrateStreak(): void {
  if (!isClient()) return;
  try {
    confetti({
      particleCount: 50,
      spread: 100,
      origin: { y: 0.5 },
      colors: ["#F472B6", "#EF4444", "#FBBF24"],
      zIndex: 9999,
    });
  } catch (err) {
    void err;
  }
}
