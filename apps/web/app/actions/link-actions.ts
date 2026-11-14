"use server";

import { z } from "zod";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { canCreateExternalLink } from "../../lib/plan-guard";

export type LinkCategory = "PF" | "PATIN" | "OTRO";

export interface LinkInput {
  name: string;
  url: string;
  description?: string;
  category: LinkCategory;
  icon?: string;
  isActive?: boolean;
}

const LinkSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  url: z.string().url("Debe ser una URL válida (ej. https://...)"),
  description: z.string().optional(),
  category: z.enum(["PF", "PATIN", "OTRO"]).default("PATIN"),
  icon: z.string().optional(),
  isActive: z.boolean().default(true)
});

function checkLinkManagePermissions(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "");
}

/**
 * getTenantLinksAction
 */
export const getTenantLinksAction = withActionLogging("getTenantLinksAction", async () => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return { success: false, error: "UNAUTHORIZED", data: null };

    const isManager = checkLinkManagePermissions(session);
    const where = isManager
      ? { tenantId: session.user.tenantId }
      : { tenantId: session.user.tenantId, isActive: true };

    const links = await prisma.externalLink.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });

    return { success: true, error: null, data: links };
  } catch (error) {
    logger.error("[getTenantLinksAction] Error", { error: String(error) });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

/**
 * createLinkAction
 */
export const createLinkAction = withActionLogging("createLinkAction", async (data: LinkInput) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!checkLinkManagePermissions(session)) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    const planCheck = await canCreateExternalLink(session!.user.tenantId);
    if (!planCheck.allowed) {
      return {
        success: false,
        error: "PLAN_LIMIT_REACHED",
        message: planCheck.reason,
        data: null,
      };
    }

    const parsed = LinkSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Datos inválidos", data: null };
    }

    const link = await prisma.externalLink.create({
      data: {
        tenantId: session!.user.tenantId,
        name: parsed.data.name,
        url: parsed.data.url,
        description: parsed.data.description || null,
        category: parsed.data.category,
        icon: parsed.data.icon || null,
        isActive: parsed.data.isActive ?? true
      }
    });

    revalidatePath("/dashboard/links");
    return { success: true, error: null, data: link };
  } catch (error) {
    logger.error("[createLinkAction] Error", { error: String(error) });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

/**
 * updateLinkAction
 */
export const updateLinkAction = withActionLogging(
  "updateLinkAction",
  async (id: string, data: Partial<LinkInput>) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkLinkManagePermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const existing = await prisma.externalLink.findFirst({
        where: { id, tenantId: session!.user.tenantId }
      });
      if (!existing) return { success: false, error: "NOT_FOUND", data: null };

      const updated = await prisma.externalLink.update({
        where: { id: existing.id },
        data: {
          name: data.name ?? undefined,
          url: data.url ?? undefined,
          description: data.description !== undefined ? data.description : undefined,
          category: data.category ?? undefined,
          icon: data.icon !== undefined ? data.icon : undefined,
          isActive: data.isActive !== undefined ? data.isActive : undefined
        }
      });

      revalidatePath("/dashboard/links");
      return { success: true, error: null, data: updated };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * toggleLinkAction
 */
export const toggleLinkAction = withActionLogging("toggleLinkAction", async (id: string) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!checkLinkManagePermissions(session)) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    const existing = await prisma.externalLink.findFirst({
      where: { id, tenantId: session!.user.tenantId }
    });
    if (!existing) return { success: false, error: "NOT_FOUND", data: null };

    const updated = await prisma.externalLink.update({
      where: { id: existing.id },
      data: { isActive: !existing.isActive }
    });

    revalidatePath("/dashboard/links");
    return { success: true, error: null, data: updated };
  } catch {
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

/**
 * deleteLinkAction
 */
export const deleteLinkAction = withActionLogging("deleteLinkAction", async (id: string) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!checkLinkManagePermissions(session)) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    await prisma.externalLink.delete({
      where: { id, tenantId: session!.user.tenantId }
    });

    revalidatePath("/dashboard/links");
    return { success: true, error: null, data: null };
  } catch {
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});
