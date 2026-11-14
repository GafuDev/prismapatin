/**
 * plan-guard.ts — Verificación de límites de plan.
 *
 * Consultan la DB y retornan { allowed: boolean; reason?: string; used?: number; limit?: number }.
 * Los Server Actions llaman estos helpers ANTES de crear.
 */
import { prisma } from "@repo/db";
import type { PlanTier } from "@repo/db";
import { getPlanLimits } from "./plans";
import type { PlanLimits } from "./plans";

export interface PlanCheckResult {
  allowed: boolean;
  reason?: string;
  used?: number;
  limit?: number;
}

/** Carga el tenant + límites efectivos en una sola query. */
async function loadTenantPlan(tenantId: string): Promise<PlanLimits> {
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    select: { plan: true, limitsOverride: true },
  });
  return getPlanLimits(tenant.plan, tenant.limitsOverride as Record<string, unknown> | null);
}

/** Verifica si se puede crear un member más. */
export async function canCreateMember(tenantId: string): Promise<PlanCheckResult> {
  const limits = await loadTenantPlan(tenantId);
  const used = await prisma.member.count({ where: { tenantId } });
  if (used >= limits.maxMembers) {
    return {
      allowed: false,
      reason: `Límite de ${limits.maxMembers} deportistas alcanzado. Actualiza tu plan.`,
      used,
      limit: limits.maxMembers,
    };
  }
  return { allowed: true, used, limit: limits.maxMembers };
}

/** Verifica misiones. type = DAILY | WEEKLY | SPECIAL */
export async function canCreateMission(
  tenantId: string,
  type: "DAILY" | "WEEKLY" | "SPECIAL"
): Promise<PlanCheckResult> {
  const limits = await loadTenantPlan(tenantId);
  if (type === "SPECIAL") return { allowed: true };

  const limit = type === "DAILY" ? limits.maxDailyMissions : limits.maxWeeklyMissions;
  const used = await prisma.mission.count({
    where: { tenantId, type, isActive: true },
  });

  if (used >= limit) {
    const label = type === "DAILY" ? "diarias" : "semanales";
    return {
      allowed: false,
      reason: `Límite de ${limit} misiones ${label} alcanzado.`,
      used,
      limit,
    };
  }
  return { allowed: true, used, limit };
}

/** Verifica temporadas. */
export async function canCreateSeason(tenantId: string): Promise<PlanCheckResult> {
  const limits = await loadTenantPlan(tenantId);
  const used = await prisma.season.count({ where: { tenantId } });
  if (used >= limits.maxSeasons) {
    return {
      allowed: false,
      reason: `Límite de ${limits.maxSeasons} temporadas alcanzado.`,
      used,
      limit: limits.maxSeasons,
    };
  }
  return { allowed: true, used, limit: limits.maxSeasons };
}

/** Verifica links externos. */
export async function canCreateExternalLink(tenantId: string): Promise<PlanCheckResult> {
  const limits = await loadTenantPlan(tenantId);
  if (!limits.allowsExternalLinks) {
    return {
      allowed: false,
      reason: "Tu plan actual no permite enlaces externos. Actualiza a PREMIUM o superior.",
    };
  }
  return { allowed: true };
}

/** Retorna stats completos del plan (para UI). */
export interface PlanUsageStats {
  plan: PlanTier;
  limits: PlanLimits;
  usage: {
    members: number;
    dailyMissions: number;
    weeklyMissions: number;
    seasons: number;
    externalLinks: number;
  };
}

export async function getPlanUsage(tenantId: string): Promise<PlanUsageStats> {
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    select: { plan: true, limitsOverride: true },
  });
  const limits = getPlanLimits(tenant.plan, tenant.limitsOverride as Record<string, unknown> | null);

  const [members, dailyMissions, weeklyMissions, seasons, externalLinks] = await Promise.all([
    prisma.member.count({ where: { tenantId } }),
    prisma.mission.count({ where: { tenantId, type: "DAILY", isActive: true } }),
    prisma.mission.count({ where: { tenantId, type: "WEEKLY", isActive: true } }),
    prisma.season.count({ where: { tenantId } }),
    prisma.externalLink.count({ where: { tenantId, isActive: true } }),
  ]);

  return {
    plan: tenant.plan,
    limits,
    usage: { members, dailyMissions, weeklyMissions, seasons, externalLinks },
  };
}
