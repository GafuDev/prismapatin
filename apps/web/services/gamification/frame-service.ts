/**
 * frame-service.ts — Servicio para desbloqueo y equipamiento automático de marcos.
 */
import { prisma } from "@repo/db";

interface EligibleCheckParams {
  isDefault: boolean;
  unlockLevel: number | null;
  unlockBadge: string | null;
  currentLevel: number;
  badgeNames: string[];
}

// Determina si un marco es elegible según nivel y badges
function isFrameEligible({
  isDefault,
  unlockLevel,
  unlockBadge,
  currentLevel,
  badgeNames,
}: EligibleCheckParams): boolean {
  if (isDefault) return true;
  if (unlockLevel !== null && currentLevel >= unlockLevel) return true;
  if (unlockBadge !== null && badgeNames.includes(unlockBadge)) return true;
  return false;
}

// Auto-equipa el mejor marco disponible si el miembro no tiene uno equipado
export async function autoEquipBestIfNone(
  memberId: string
): Promise<string | null> {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    select: {
      equippedFrameId: true,
      frames: {
        include: { frame: true },
        orderBy: { frame: { order: "desc" } },
      },
    },
  });

  if (!member || member.equippedFrameId) return member?.equippedFrameId ?? null;
  if (member.frames.length === 0) return null;

  // Selecciona el de mayor orden que no sea default, o default si es el único
  const nonDefault = member.frames.find((mf) => !mf.frame.isDefault);
  const best = nonDefault ?? member.frames[0];
  if (!best) return null;

  await prisma.member.update({
    where: { id: memberId },
    data: { equippedFrameId: best.frameId },
  });

  return best.frameId;
}

// Desbloquea todos los marcos elegibles para el miembro y retorna nombres nuevos
export async function unlockEligibleFrames(
  memberId: string,
  currentLevel: number,
  badgeNames: string[] = []
): Promise<string[]> {
  const [allFrames, existingMemberFrames, memberBadges] = await Promise.all([
    prisma.frame.findMany({ orderBy: { order: "asc" } }),
    prisma.memberFrame.findMany({
      where: { memberId },
      select: { frameId: true },
    }),
    prisma.memberBadge.findMany({
      where: { memberId },
      include: { badge: true },
    }),
  ]);

  const allBadges = Array.from(
    new Set([...badgeNames, ...memberBadges.map((mb) => mb.badge.name)])
  );
  const existingIds = new Set(existingMemberFrames.map((emf) => emf.frameId));
  const newlyUnlockedNames: string[] = [];

  for (const frame of allFrames) {
    if (existingIds.has(frame.id)) continue;

    const eligible = isFrameEligible({
      isDefault: frame.isDefault,
      unlockLevel: frame.unlockLevel,
      unlockBadge: frame.unlockBadge,
      currentLevel,
      badgeNames: allBadges,
    });

    if (eligible) {
      await prisma.memberFrame
        .create({
          data: {
            memberId,
            frameId: frame.id,
            isActive: false,
          },
        })
        .catch(() => {});

      if (!frame.isDefault) {
        newlyUnlockedNames.push(frame.name);
      }
    }
  }

  if (newlyUnlockedNames.length > 0 || existingMemberFrames.length === 0) {
    await autoEquipBestIfNone(memberId);
  }

  return newlyUnlockedNames;
}
