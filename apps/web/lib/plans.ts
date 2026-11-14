/**
 * plans.ts — Configuración de límites por plan (BASIC/PREMIUM/ULTRA/FEDERATED).
 *
 * Un solo lugar para cambiar límites. Los Server Actions consultan estas
 * constantes + `getPlanLimits()` que respeta overrides del super admin.
 */
import type { PlanTier } from "@repo/db";

export interface PlanLimits {
  maxMembers: number; // Infinity = ilimitado
  maxDailyMissions: number;
  maxWeeklyMissions: number;
  maxMonthlyTrainings: number;
  maxSeasons: number;
  allowsExternalLinks: boolean;
  allowsClubBranding: boolean; // logo + colores propios (vs heredar Prisma)
  allowsFederationModule: boolean;
  allowsAdvancedMetrics: boolean;
  priceCLP: number; // informativo, no cobra
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  BASIC: {
    maxMembers: 10,
    maxDailyMissions: 2,
    maxWeeklyMissions: 1,
    maxMonthlyTrainings: 2,
    maxSeasons: 1,
    allowsExternalLinks: false,
    allowsClubBranding: false,
    allowsFederationModule: false,
    allowsAdvancedMetrics: false,
    priceCLP: 0,
  },
  PREMIUM: {
    maxMembers: 20,
    maxDailyMissions: 4,
    maxWeeklyMissions: 2,
    maxMonthlyTrainings: 4,
    maxSeasons: 2,
    allowsExternalLinks: true,
    allowsClubBranding: true,
    allowsFederationModule: false,
    allowsAdvancedMetrics: false,
    priceCLP: 29990,
  },
  ULTRA: {
    maxMembers: 30,
    maxDailyMissions: 5,
    maxWeeklyMissions: 3,
    maxMonthlyTrainings: 6,
    maxSeasons: 3,
    allowsExternalLinks: true,
    allowsClubBranding: true,
    allowsFederationModule: false,
    allowsAdvancedMetrics: true,
    priceCLP: 49990,
  },
  FEDERATED: {
    maxMembers: Infinity,
    maxDailyMissions: Infinity,
    maxWeeklyMissions: Infinity,
    maxMonthlyTrainings: Infinity,
    maxSeasons: Infinity,
    allowsExternalLinks: true,
    allowsClubBranding: true,
    allowsFederationModule: true,
    allowsAdvancedMetrics: true,
    priceCLP: 99990,
  },
};

/**
 * Retorna los límites efectivos del tenant, aplicando `limitsOverride` si existe.
 * Un super admin puede override cualquier campo por tenant.
 */
export function getPlanLimits(
  plan: PlanTier,
  override?: Record<string, unknown> | null
): PlanLimits {
  const base = PLAN_LIMITS[plan];
  if (!override) return base;

  const merged = { ...base };
  for (const key of Object.keys(base) as Array<keyof PlanLimits>) {
    if (override[key] !== undefined && override[key] !== null) {
      (merged as Record<string, unknown>)[key] = override[key];
    }
  }
  return merged;
}

/** Formatea Infinity como "∞" para UI. */
export function formatLimit(n: number): string {
  return n === Infinity ? "∞" : String(n);
}
