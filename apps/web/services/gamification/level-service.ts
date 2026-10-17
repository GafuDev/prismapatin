/**
 * level-service.ts
 *
 * Fuente unica de verdad para convertir XP acumulada en nivel.
 * La tabla viene de REGLAS_GAMIFICACION.md y los componentes solo consumen
 * el resultado calculado, sin repetir reglas visualmente.
 */

export type LevelDefinition = {
  level: number;
  requiredXp: number;
};

export type LevelProgress = {
  currentLevel: number;
  currentXp: number;
  currentLevelXp: number;
  nextLevel: number | null;
  nextLevelXp: number | null;
  xpForNextLevel: number;
  xpEarnedInLevel: number;
  xpNeededInLevel: number;
  progressPercent: number;
  isMaxLevel: boolean;
};

export const LEVEL_TABLE: LevelDefinition[] = [
  { level: 1, requiredXp: 0 },
  { level: 2, requiredXp: 100 },
  { level: 3, requiredXp: 250 },
  { level: 4, requiredXp: 500 },
  { level: 5, requiredXp: 900 },
  { level: 6, requiredXp: 1400 },
  { level: 7, requiredXp: 2000 },
  { level: 8, requiredXp: 2800 },
  { level: 9, requiredXp: 3800 },
  { level: 10, requiredXp: 5000 },
  { level: 11, requiredXp: 6500 },
  { level: 12, requiredXp: 8200 },
  { level: 13, requiredXp: 10000 },
  { level: 14, requiredXp: 12000 },
  { level: 15, requiredXp: 14500 },
  { level: 16, requiredXp: 17500 },
  { level: 17, requiredXp: 21000 },
  { level: 18, requiredXp: 25000 },
  { level: 19, requiredXp: 29500 },
  { level: 20, requiredXp: 35000 }
];

export function calculateLevelProgress(xp: number): LevelProgress {
  const safeXp = Number.isFinite(xp) ? xp : 0;
  const currentXp = Math.max(0, Math.floor(safeXp));

  const currentIndex = LEVEL_TABLE.reduce((bestIndex, definition, index) => {
    return currentXp >= definition.requiredXp ? index : bestIndex;
  }, 0);

  const currentDefinition = LEVEL_TABLE[currentIndex] ?? LEVEL_TABLE[0]!;
  const nextDefinition = LEVEL_TABLE[currentIndex + 1] ?? null;

  if (!nextDefinition) {
    return {
      currentLevel: currentDefinition.level,
      currentXp,
      currentLevelXp: currentDefinition.requiredXp,
      nextLevel: null,
      nextLevelXp: null,
      xpForNextLevel: 0,
      xpEarnedInLevel: currentXp - currentDefinition.requiredXp,
      xpNeededInLevel: 0,
      progressPercent: 100,
      isMaxLevel: true
    };
  }

  // El progreso se mide solo dentro del tramo entre el nivel actual y el siguiente.
  const xpNeededInLevel = nextDefinition.requiredXp - currentDefinition.requiredXp;
  const xpEarnedInLevel = currentXp - currentDefinition.requiredXp;
  const progressPercent = Math.min(100, Math.round((xpEarnedInLevel / xpNeededInLevel) * 100));

  return {
    currentLevel: currentDefinition.level,
    currentXp,
    currentLevelXp: currentDefinition.requiredXp,
    nextLevel: nextDefinition.level,
    nextLevelXp: nextDefinition.requiredXp,
    xpForNextLevel: nextDefinition.requiredXp - currentXp,
    xpEarnedInLevel,
    xpNeededInLevel,
    progressPercent,
    isMaxLevel: false
  };
}
