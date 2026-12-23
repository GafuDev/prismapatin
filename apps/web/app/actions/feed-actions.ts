/**
 * apps/web/app/actions/feed-actions.ts
 *
 * Server Actions para el Muro de Logros v2.0 (Fase 7).
 * - getFeedPostsAction: consulta paginada aislada por tenant y excluye soft-deleted.
 * - toggleReactionAction: reacciona a publicaciones con whitelist y rate limiting por miembro.
 */
"use server";

import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidateFeed } from "../../lib/revalidate";
import { rateLimit } from "../../lib/rate-limit";
import { withActionLogging } from "../../lib/action-logger";
import { sendPushToMember } from "../../lib/push";

const ALLOWED_REACTIONS = new Set(["APPLAUSE", "HEART", "FIRE"]);
const REACTION_EMOJIS: Record<string, string> = {
  APPLAUSE: "👏",
  HEART: "❤️",
  FIRE: "🔥",
};

/**
 * Consulta las publicaciones del muro de logros correspondientes al tenant autenticado.
 */
export const getFeedPostsAction = withActionLogging(
  "getFeedPostsAction",
  async (cursor?: string, limit: number = 20) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const posts = await prisma.achievementPost.findMany({
        where: {
          tenantId: session.user.tenantId,
          deletedAt: null
        },
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        skip: cursor ? 1 : 0,
        orderBy: { createdAt: "desc" },
        include: {
          member: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatarUrl: true,
              equippedFrame: { select: { styleKey: true } },
            },
          },
          reactions: true,
        },
      });

      let nextCursor: string | null = null;
      if (posts.length > limit) {
        const nextItem = posts.pop();
        nextCursor = nextItem?.id || null;
      }

      return { success: true, error: null, data: { posts, nextCursor } };
    } catch (error) {
      logger.error("[getFeedPostsAction] Error", { error });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * Alterna una reacción sobre una publicación del muro respetando cuota y aislamiento.
 */
export const toggleReactionAction = withActionLogging(
  "toggleReactionAction",
  async (postId: string, reactionType: string) => {
    try {
      const normalizedType = reactionType.toUpperCase();
      if (!ALLOWED_REACTIONS.has(normalizedType)) {
        return { success: false, error: "INVALID_REACTION", data: null };
      }

      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.id || !session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const member = await prisma.member.findFirst({
        where: { userId: session.user.id, tenantId: session.user.tenantId }
      });
      if (!member) {
        return { success: false, error: "MEMBER_NOT_FOUND", data: null };
      }

      // Control de velocidad: 30 reacciones por minuto por miembro
      const rl = await rateLimit(`reaction:${member.id}`, 30, 60);
      if (!rl.success) {
        return { success: false, error: "RATE_LIMITED", data: null };
      }

      const post = await prisma.achievementPost.findFirst({
        where: { id: postId, tenantId: session.user.tenantId, deletedAt: null }
      });
      if (!post) {
        return { success: false, error: "POST_NOT_FOUND", data: null };
      }

      const existing = await prisma.reaction.findUnique({
        where: { postId_memberId: { postId, memberId: member.id } }
      });

      let toggled = false;
      let action: "created" | "removed" | "replaced" = "created";
      let resultingType: string | null = normalizedType;

      if (existing && existing.type === normalizedType) {
        await prisma.reaction.delete({ where: { id: existing.id } });
        toggled = false;
        action = "removed";
        resultingType = null;
      } else if (existing) {
        await prisma.reaction.update({
          where: { id: existing.id },
          data: { type: normalizedType },
        });
        toggled = true;
        action = "replaced";
      } else {
        await prisma.reaction.create({
          data: { postId, memberId: member.id, type: normalizedType },
        });
        toggled = true;
        action = "created";
        if (post.memberId !== member.id) {
          const emoji = REACTION_EMOJIS[normalizedType] ?? "👏";
          const actorName = `${member.firstName} ${member.lastName}`.trim();
          void sendPushToMember(post.memberId, {
            title: "Nueva reacción en tu logro",
            body: `${actorName} reaccionó ${emoji} a "${post.title}"`,
            url: "/dashboard/feed",
            tag: `reaction-${post.id}`,
          }).catch(() => {});
        }
      }

      revalidateFeed();
      return { success: true, error: null, data: { toggled, action, type: resultingType } };
    } catch (error) {
      logger.error("[toggleReactionAction] Error", { error });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

