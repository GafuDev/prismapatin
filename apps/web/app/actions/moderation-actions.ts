/**
 * apps/web/app/actions/moderation-actions.ts
 *
 * Server Actions para moderación del Muro de Logros (Fase 7.5).
 * Permite a roles ADMIN, COACH y OWNER ocultar publicaciones (soft-delete)
 * y registrar de forma inmutable la acción en ModerationLog.
 */
"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";

const hidePostSchema = z.object({
  postId: z.string().min(1, "postId es obligatorio"),
  reason: z.string().min(3, "La razón debe tener al menos 3 caracteres").max(200)
});

/**
 * Oculta una publicación mediante soft-delete y registra la trazabilidad en ModerationLog.
 */
export const hidePostAction = withActionLogging(
  "hidePostAction",
  async (postId: string, reason: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.id || !session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const role = session.user.role ?? "";
      if (!["ADMIN", "COACH", "OWNER"].includes(role)) {
        return { success: false, error: "FORBIDDEN", data: null };
      }

      const parsed = hidePostSchema.safeParse({ postId, reason });
      if (!parsed.success) {
        return { success: false, error: "BAD_REQUEST", data: null };
      }

      const post = await prisma.achievementPost.findFirst({
        where: { id: postId, tenantId: session.user.tenantId, deletedAt: null }
      });
      if (!post) {
        return { success: false, error: "POST_NOT_FOUND", data: null };
      }

      await prisma.$transaction([
        prisma.achievementPost.update({
          where: { id: postId },
          data: { deletedAt: new Date() }
        }),
        prisma.moderationLog.create({
          data: {
            tenantId: session.user.tenantId,
            postId,
            actionById: session.user.id,
            reason: parsed.data.reason
          }
        })
      ]);

      logger.info("Publicación ocultada por moderación", {
        postId,
        tenantId: session.user.tenantId,
        moderatedBy: session.user.id,
        reason: parsed.data.reason
      });

      revalidatePath("/dashboard/feed");
      return { success: true, error: null, data: { postId } };
    } catch (error) {
      logger.error("[hidePostAction] Error", { error });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

