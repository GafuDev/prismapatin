/**
 * apps/web/services/gamification/feed-service.ts
 *
 * Servicio de emisión de hitos en el Muro de Logros v2.0 (Fase 7).
 * Valida triggers contra una lista blanca estricta y deriva el tenantId
 * directamente del registro Member en la base de datos para evitar suplantaciones.
 */
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";

export interface MilestoneEvent {
  type: "BADGE_UNLOCKED" | "LEVEL_UP" | "SEASON_END" | "MISSION_APPROVED";
  badgeId?: string;
  title: string;
  subtitle?: string;
  icon: string;
}

const ALLOWED_BADGE_IDS = new Set([
  "esfuerzo",
  "constancia",
  "dedicacion",
  "perseverancia",
  "prisma"
]);
const ALLOWED_TRIGGERS = new Set([
  "BADGE_UNLOCKED",
  "LEVEL_UP",
  "SEASON_END",
  "MISSION_APPROVED",
]);

/**
 * Valida si un evento de hito cumple con la política de seguridad y whitelist.
 */
function isValidMilestone(event: MilestoneEvent): boolean {
  if (!ALLOWED_TRIGGERS.has(event.type)) {
    return false;
  }

  if (event.type === "BADGE_UNLOCKED") {
    if (!event.badgeId) return false;
    // Normalizamos: minúsculas + sin tildes para tolerar "Dedicación" vs "dedicacion"
    const normalized = event.badgeId
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (!ALLOWED_BADGE_IDS.has(normalized)) return false;
  }

  return true; 
}

/**
 * Emite una publicación en el muro de logros si el evento califica como hito oficial.
 */
export async function emitIfMilestone(memberId: string, event: MilestoneEvent) {
  if (!isValidMilestone(event)) {
    return null;
  }

  // Derivar tenantId exclusivamente desde el registro persistido del miembro
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    select: { tenantId: true }
  });

  if (!member) return null;

  try {
    const post = await prisma.achievementPost.create({
      data: {
        tenantId: member.tenantId,
        memberId,
        type: event.type,
        title: event.title,
        subtitle: event.subtitle || null,
        icon: event.icon
      }
    });

    logger.info("Hito publicado en el muro de logros", {
      postId: post.id,
      memberId,
      type: event.type
    });
    return post;
  } catch (error) {
    logger.error("Error al emitir hito en el muro", { memberId, error });
    return null;
  }
}

