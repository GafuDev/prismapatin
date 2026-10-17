/**
 * title-engine.ts
 *
 * Motor oficial de titulos automaticos.
 * Desbloquea titulos segun la XP acumulada y mantiene solo uno activo.
 */

import { prisma } from "@repo/db";
import { logger } from "@repo/logger";

type TitleRule = {
  name: string;
  requiredXp: number;
};

export type TitleEngineResult = {
  unlocked: string[];
  activeTitle: string | null;
  totalXp: number;
};

export const TITLE_RULES: TitleRule[] = [
  { name: "Promesa del Club", requiredXp: 1000 },
  { name: "Patinadora Destacada", requiredXp: 3000 },
  { name: "Talento Prisma", requiredXp: 6000 },
  { name: "Patinadora Elite", requiredXp: 10000 },
  { name: "Embajadora Prisma", requiredXp: 15000 },
  { name: "Reina del Axel", requiredXp: 22000 },
  { name: "Leyenda Prisma", requiredXp: 35000 }
];

async function getOrCreateSystemTitle(tenantId: string, name: string) {
  const existing = await prisma.title.findFirst({
    where: { tenantId, name },
    orderBy: { createdAt: "asc" }
  });

  if (existing) return existing;

  return prisma.title.create({
    data: { tenantId, name }
  });
}

export async function evaluateAndAwardTitles(
  memberId: string,
  tenantId: string
): Promise<TitleEngineResult> {
  const member = await prisma.member.findFirst({
    where: { id: memberId, tenantId },
    select: { id: true }
  });

  if (!member) {
    logger.info("[title-engine] Miembro no encontrado", { memberId, tenantId });
    return { unlocked: [], activeTitle: null, totalXp: 0 };
  }

  const [xpAggregate, memberTitles] = await Promise.all([
    prisma.pointLog.aggregate({
      where: { memberId, tenantId },
      _sum: { points: true }
    }),
    prisma.memberTitle.findMany({
      where: { memberId },
      include: { title: true }
    })
  ]);

  const totalXp = xpAggregate._sum.points ?? 0;
  const unlockedNames = new Set(memberTitles.map((memberTitle) => memberTitle.title.name));
  const eligibleRules = TITLE_RULES.filter((rule) => totalXp >= rule.requiredXp);
  const newRules = eligibleRules.filter((rule) => !unlockedNames.has(rule.name));

  if (newRules.length === 0) {
    const activeTitle = memberTitles.find((memberTitle) => memberTitle.isActive)?.title.name ?? null;
    return { unlocked: [], activeTitle, totalXp };
  }

  const unlockedTitles: { id: string; name: string }[] = [];
  for (const rule of newRules) {
    const title = await getOrCreateSystemTitle(tenantId, rule.name);
    await prisma.memberTitle.upsert({
      where: { memberId_titleId: { memberId, titleId: title.id } },
      update: {},
      create: { memberId, titleId: title.id, isActive: false }
    });
    unlockedTitles.push(title);
  }

  // Si se desbloquean varios titulos de una vez, queda activo el de mayor requisito.
  const highestNewRule = newRules[newRules.length - 1]!;
  const activeTitle = unlockedTitles.find((title) => title.name === highestNewRule.name)!;

  await prisma.$transaction([
    prisma.memberTitle.updateMany({
      where: { memberId },
      data: { isActive: false }
    }),
    prisma.memberTitle.update({
      where: { memberId_titleId: { memberId, titleId: activeTitle.id } },
      data: { isActive: true }
    })
  ]);

  const unlocked = newRules.map((rule) => rule.name);
  logger.info("[title-engine] Titulos automaticos desbloqueados", {
    memberId,
    tenantId,
    unlocked,
    activeTitle: activeTitle.name
  });

  return { unlocked, activeTitle: activeTitle.name, totalXp };
}
