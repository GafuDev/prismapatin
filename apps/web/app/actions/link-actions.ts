/**
 * link-actions.ts — Server Actions para enlaces externos de entrenamiento y audiencia.
 */
"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "@repo/logger/server";
import { canCreateExternalLink } from "../../lib/plan-guard";
import * as att from "./attendance-actions";

export type LinkCategory = "PF" | "PATIN" | "OTRO";

export type AudienceInput =
  | { mode: "all" }
  | { mode: "groups"; groupIds: string[] }
  | { mode: "individuals"; memberIds: string[] };

export interface LinkInput {
  name: string;
  url: string;
  description?: string;
  category: LinkCategory;
  icon?: string;
  isActive?: boolean;
  audience?: AudienceInput;
}

const LinkSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  url: z.string().url("Debe ser una URL válida (ej. https://...)"),
  description: z.string().optional(),
  category: z.enum(["PF", "PATIN", "OTRO"]).default("PATIN"),
  icon: z.string().optional(),
  isActive: z.boolean().default(true),
});

function isStaffSession(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "");
}

async function resolveCallerMemberId(session: Session): Promise<string | null> {
  const custom = (session.user as { memberId?: string }).memberId;
  if (custom) return custom;
  if (!prisma.member?.findFirst) return null;
  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true },
  });
  return member?.id ?? null;
}

export async function getTenantLinksAction() {
  return withActionLogging("getTenantLinksAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) return { success: false, error: "UNAUTHORIZED", data: null };

      const isStaff = isStaffSession(session);
      let where: Record<string, unknown>;

      if (isStaff) {
        where = { tenantId: session.user.tenantId };
      } else {
        const memberId = await resolveCallerMemberId(session);
        if (memberId) {
          let memberGroupIds: string[] = [];
          if (prisma.memberGroup?.findMany) {
            const mg = await prisma.memberGroup.findMany({
              where: { memberId },
              select: { groupId: true },
            });
            memberGroupIds = mg.map((g) => g.groupId);
          }
          where = {
            tenantId: session.user.tenantId,
            isActive: true,
            audiences: {
              some: {
                OR: [
                  { memberId },
                  { groupId: { in: memberGroupIds } },
                  { AND: [{ memberId: null }, { groupId: null }] },
                ],
              },
            },
          };
        } else {
          where = { tenantId: session.user.tenantId, isActive: true };
        }
      }

      const links = await prisma.externalLink.findMany({
        where,
        orderBy: { createdAt: "desc" },
      });
      return { success: true, error: null, data: links };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

async function persistAudience(
  tx: typeof prisma,
  linkId: string,
  tenantId: string,
  audience?: AudienceInput
) {
  if (!tx.linkAudience?.create) return;
  await tx.linkAudience.deleteMany({ where: { linkId } });
  if (!audience || audience.mode === "all") {
    await tx.linkAudience.create({
      data: { linkId, memberId: null, groupId: null },
    });
    return;
  }
  if (audience.mode === "groups") {
    const valid = await tx.group.findMany({
      where: { id: { in: audience.groupIds }, tenantId },
      select: { id: true },
    });
    for (const g of valid) {
      await tx.linkAudience.create({
        data: { linkId, memberId: null, groupId: g.id },
      });
    }
  } else if (audience.mode === "individuals") {
    const valid = await tx.member.findMany({
      where: { id: { in: audience.memberIds }, tenantId },
      select: { id: true },
    });
    for (const m of valid) {
      await tx.linkAudience.create({
        data: { linkId, memberId: m.id, groupId: null },
      });
    }
  }
}

export async function createLinkAction(data: LinkInput) {
  return withActionLogging("createLinkAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      const planCheck = await canCreateExternalLink(session!.user.tenantId);
      if (!planCheck.allowed) {
        return { success: false, error: "PLAN_LIMIT_REACHED", message: planCheck.reason, data: null };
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
          isActive: parsed.data.isActive ?? true,
        },
      });

      await persistAudience(prisma, link.id, session!.user.tenantId, data.audience);
      revalidatePath("/dashboard/links");
      revalidatePath("/dashboard/training/links");
      return { success: true, error: null, data: link };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function updateLinkAction(id: string, data: Partial<LinkInput>) {
  return withActionLogging("updateLinkAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      const existing = await prisma.externalLink.findFirst({
        where: { id, tenantId: session!.user.tenantId },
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
          isActive: data.isActive !== undefined ? data.isActive : undefined,
        },
      });

      if (data.audience) {
        await persistAudience(prisma, existing.id, session!.user.tenantId, data.audience);
      }
      revalidatePath("/dashboard/links");
      revalidatePath("/dashboard/training/links");
      return { success: true, error: null, data: updated };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function toggleLinkAction(id: string) {
  return withActionLogging("toggleLinkAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      const existing = await prisma.externalLink.findFirst({
        where: { id, tenantId: session!.user.tenantId },
      });
      if (!existing) return { success: false, error: "NOT_FOUND", data: null };

      const updated = await prisma.externalLink.update({
        where: { id: existing.id },
        data: { isActive: !existing.isActive },
      });

      revalidatePath("/dashboard/links");
      revalidatePath("/dashboard/training/links");
      return { success: true, error: null, data: updated };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function deleteLinkAction(id: string) {
  return withActionLogging("deleteLinkAction", async () => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED", data: null };

      await prisma.externalLink.delete({
        where: { id, tenantId: session!.user.tenantId },
      });

      revalidatePath("/dashboard/links");
      revalidatePath("/dashboard/training/links");
      return { success: true, error: null, data: null };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  })();
}

export async function updateLinkAudienceAction(linkId: string, audience: AudienceInput) {
  return withActionLogging("updateLinkAudienceAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED" };

    const link = await prisma.externalLink.findFirst({
      where: { id: linkId, tenantId: session!.user.tenantId },
    });
    if (!link) return { success: false, error: "NOT_FOUND" };

    await persistAudience(prisma, linkId, session!.user.tenantId, audience);
    revalidatePath("/dashboard/links");
    revalidatePath("/dashboard/training/links");
    return { success: true };
  })();
}

export async function markAttendanceAction(
  linkId: string,
  memberId: string,
  status: "PRESENT" | "ABSENT" | "JUSTIFIED"
) {
  return att.markAttendanceAction(linkId, memberId, status);
}

export async function markAttendanceBatchAction(
  linkId: string,
  records: Array<{ memberId: string; status: "PRESENT" | "ABSENT" | "JUSTIFIED" }>
) {
  return att.markAttendanceBatchAction(linkId, records);
}

export async function selfCheckInAction(linkId: string) {
  return att.selfCheckInAction(linkId);
}

export async function getAttendanceForLinkAction(linkId: string) {
  return att.getAttendanceForLinkAction(linkId);
}

export async function getMemberAttendancePercentageAction(memberId: string) {
  return att.getMemberAttendancePercentageAction(memberId);
}

export async function getClubAttendancePercentageAction() {
  return att.getClubAttendancePercentageAction();
}
