/**
 * badge-engine.ts
 *
 * Motor oficial de badges automaticas.
 * Evalua la XP acumulada y las habilidades completas del miembro usando
 * las reglas de REGLAS_GAMIFICACION.md, y evita otorgar la misma badge dos veces.
 */

import { prisma } from "@repo/db";
import { logger } from "@repo/logger";

type BadgeRuleType = "XP" | "SKILLS_COMPLETED";

type BadgeRule = {
  name: string;
  icon: string;
  description: string;
  type: BadgeRuleType;
  threshold: number;
};

export type BadgeEngineResult = {
  awarded: string[];
  totalXp: number;
  completedSkills: number;
};

export const BADGE_RULES: BadgeRule[] = [
  {
    name: "Esfuerzo",
    icon: "\u{1F496}",
    description: "Alcanza 100 XP acumulada.",
    type: "XP",
    threshold: 100
  },
  {
    name: "Constancia",
    icon: "\u{1F525}",
    description: "Alcanza 500 XP acumulada.",
    type: "XP",
    threshold: 500
  },
  {
    name: "Dedicaci\u00f3n",
    icon: "\u{2B50}",
    description: "Alcanza 1000 XP acumulada.",
    type: "XP",
    threshold: 1000
  },
  {
    name: "Perseverancia",
    icon: "\u{1F48E}",
    description: "Alcanza 2500 XP acumulada.",
    type: "XP",
    threshold: 2500
  },
  {
    name: "Prisma",
    icon: "\u{1F451}",
    description: "Alcanza 5000 XP acumulada.",
    type: "XP",
    threshold: 5000
  },
  {
    name: "T\u00e9cnica Inicial",
    icon: "\u{1F3C5}",
    description: "Completa 5 habilidades.",
    type: "SKILLS_COMPLETED",
    threshold: 5
  },
  {
    name: "T\u00e9cnica Intermedia",
    icon: "\u{1F947}",
    description: "Completa 15 habilidades.",
    type: "SKILLS_COMPLETED",
    threshold: 15
  },
  {
    name: "T\u00e9cnica Avanzada",
    icon: "\u{1F3C6}",
    description: "Completa 30 habilidades.",
    type: "SKILLS_COMPLETED",
    threshold: 30
  }
];

function isRuleCompleted(rule: BadgeRule, totalXp: number, completedSkills: number) {
  if (rule.type === "XP") return totalXp >= rule.threshold;
  return completedSkills >= rule.threshold;
}

async function getOrCreateSystemBadge(rule: BadgeRule, tenantId: string) {
  const existing = await prisma.badge.findFirst({
    where: {
      tenantId,
      name: rule.name
    },
    orderBy: { createdAt: "asc" }
  });

  if (existing) return existing;

  return prisma.badge.create({
    data: {
      tenantId,
      name: rule.name,
      icon: rule.icon,
      description: rule.description,
      category: "SYSTEM"
    }
  });
}

export async function awardSystemBadgeByName(memberId: string, tenantId: string, name: string) {
  const rule = BADGE_RULES.find((badgeRule) => badgeRule.name === name);
  if (!rule) return false;

  const badge = await getOrCreateSystemBadge(rule, tenantId);
  const existing = await prisma.memberBadge.findUnique({
    where: { memberId_badgeId: { memberId, badgeId: badge.id } }
  });
  if (existing) return false;

  await prisma.memberBadge.create({ data: { memberId, badgeId: badge.id } });
  return true;
}

export async function evaluateAndAwardBadges(
  memberId: string,
  tenantId: string
): Promise<BadgeEngineResult> {
  const member = await prisma.member.findFirst({
    where: { id: memberId, tenantId },
    select: { id: true }
  });

  if (!member) {
    logger.info("[badge-engine] Miembro no encontrado", { memberId, tenantId });
    return { awarded: [], totalXp: 0, completedSkills: 0 };
  }

  const [xpAggregate, completedSkills, memberBadges] = await Promise.all([
    prisma.pointLog.aggregate({
      where: { memberId, tenantId },
      _sum: { points: true }
    }),
    prisma.progress.count({
      where: { memberId, tenantId, score: 100 }
    }),
    prisma.memberBadge.findMany({
      where: { memberId },
      include: { badge: true }
    })
  ]);

  const totalXp = xpAggregate._sum.points ?? 0;
  const awardedBadgeNames = new Set(memberBadges.map((memberBadge) => memberBadge.badge.name));
  const awarded: string[] = [];

  for (const rule of BADGE_RULES) {
    if (!isRuleCompleted(rule, totalXp, completedSkills)) continue;
    if (awardedBadgeNames.has(rule.name)) continue;

    const badge = await getOrCreateSystemBadge(rule, tenantId);

    await prisma.memberBadge.upsert({
      where: { memberId_badgeId: { memberId, badgeId: badge.id } },
      update: {},
      create: { memberId, badgeId: badge.id }
    });

    awardedBadgeNames.add(rule.name);
    awarded.push(rule.name);
  }

  if (awarded.length > 0) {
    logger.info("[badge-engine] Badges automaticas otorgadas", {
      memberId,
      tenantId,
      awarded
    });
  }

  return { awarded, totalXp, completedSkills };
}
