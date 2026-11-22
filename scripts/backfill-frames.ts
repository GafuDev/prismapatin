/**
 * scripts/backfill-frames.ts
 *
 * Backfill retroactivo de marcos para miembros existentes según XP y badges actuales.
 */
import "dotenv/config";
import { prisma } from "@repo/db";
import { calculateLevelProgress } from "../apps/web/services/gamification/level-service";
import {
  unlockEligibleFrames,
  autoEquipBestIfNone,
} from "../apps/web/services/gamification/frame-service";

async function main() {
  try {
    const members = await prisma.member.findMany({
      select: { id: true, firstName: true, lastName: true },
    });

    console.log(`Procesando backfill de marcos para ${members.length} miembros...`);
    let processed = 0;

    for (const member of members) {
      const [pointSum, memberBadges] = await Promise.all([
        prisma.pointLog.aggregate({
          where: { memberId: member.id },
          _sum: { points: true },
        }),
        prisma.memberBadge.findMany({
          where: { memberId: member.id },
          include: { badge: true },
        }),
      ]);

      const totalXp = pointSum._sum.points ?? 0;
      const currentLevel = calculateLevelProgress(totalXp).currentLevel;
      const badgeNames = memberBadges.map((mb) => mb.badge.name);

      await unlockEligibleFrames(member.id, currentLevel, badgeNames);
      await autoEquipBestIfNone(member.id);
      processed++;
    }

    console.log(`Backfill completado: ${processed} miembros actualizados.`);
  } catch (error) {
    console.error("Error en backfill de marcos:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

void main();
