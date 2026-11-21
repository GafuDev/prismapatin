/**
 * groups-actions.ts — Server Actions para gestión de Grupos y asignaciones de miembros.
 */
"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "@repo/logger/server";

export type GroupSummary = {
  id: string;
  name: string;
  memberCount: number;
};

const IdSchema = z.string().min(1).max(64);
const NameSchema = z.string().trim().min(1, "El nombre es obligatorio").max(100);

type AuthResult =
  | { ok: true; session: Session; tenantId: string }
  | { ok: false; error: "NO_TENANT" | "UNAUTHORIZED" };

async function checkStaffSession(): Promise<AuthResult> {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return { ok: false, error: "NO_TENANT" };
  const role = session.user.role ?? "";
  if (!["COACH", "ADMIN", "OWNER"].includes(role)) {
    return { ok: false, error: "UNAUTHORIZED" };
  }
  return { ok: true, session, tenantId: session.user.tenantId };
}

export async function getGroups(): Promise<GroupSummary[]> {
  return withActionLogging("getGroups", async () => {
    const auth = await checkStaffSession();
    if (!auth.ok) return [];

    const groups = await prisma.group.findMany({
      where: { tenantId: auth.tenantId },
      include: {
        _count: { select: { members: true } },
      },
      orderBy: { name: "asc" },
    });

    return groups.map((g) => ({
      id: g.id,
      name: g.name,
      memberCount: g._count.members,
    }));
  })();
}

export async function createGroup(
  name: string
): Promise<{ success: boolean; id?: string; error?: string }> {
  return withActionLogging("createGroup", async () => {
    const auth = await checkStaffSession();
    if (!auth.ok) return { success: false, error: auth.error };

    const parsed = NameSchema.safeParse(name);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? "Nombre inválido" };
    }

    try {
      const group = await prisma.group.create({
        data: {
          tenantId: auth.tenantId,
          name: parsed.data,
        },
      });
      revalidatePath("/dashboard/settings/groups");
      revalidatePath("/dashboard/links");
      return { success: true, id: group.id };
    } catch {
      return { success: false, error: "Ya existe un grupo con ese nombre" };
    }
  })();
}

export async function updateGroup(
  groupId: string,
  name: string
): Promise<{ success: boolean; error?: string }> {
  return withActionLogging("updateGroup", async () => {
    const auth = await checkStaffSession();
    if (!auth.ok) return { success: false, error: auth.error };

    const parsedId = IdSchema.safeParse(groupId);
    const parsedName = NameSchema.safeParse(name);
    if (!parsedId.success || !parsedName.success) {
      return { success: false, error: "Datos inválidos" };
    }

    try {
      await prisma.group.update({
        where: { id: parsedId.data, tenantId: auth.tenantId },
        data: { name: parsedName.data },
      });
      revalidatePath("/dashboard/settings/groups");
      revalidatePath("/dashboard/links");
      return { success: true };
    } catch {
      return { success: false, error: "Error al actualizar grupo" };
    }
  })();
}

export async function deleteGroup(
  groupId: string
): Promise<{ success: boolean; error?: string }> {
  return withActionLogging("deleteGroup", async () => {
    const auth = await checkStaffSession();
    if (!auth.ok) return { success: false, error: auth.error };

    const parsedId = IdSchema.safeParse(groupId);
    if (!parsedId.success) return { success: false, error: "ID inválido" };

    try {
      await prisma.group.delete({
        where: { id: parsedId.data, tenantId: auth.tenantId },
      });
      revalidatePath("/dashboard/settings/groups");
      revalidatePath("/dashboard/links");
      return { success: true };
    } catch {
      return { success: false, error: "Error al eliminar grupo" };
    }
  })();
}

export async function addMemberToGroup(
  groupId: string,
  memberId: string
): Promise<{ success: boolean; error?: string }> {
  return withActionLogging("addMemberToGroup", async () => {
    const auth = await checkStaffSession();
    if (!auth.ok) return { success: false, error: auth.error };

    const parsedG = IdSchema.safeParse(groupId);
    const parsedM = IdSchema.safeParse(memberId);
    if (!parsedG.success || !parsedM.success) return { success: false, error: "IDs inválidos" };

    const group = await prisma.group.findFirst({
      where: { id: parsedG.data, tenantId: auth.tenantId },
    });
    const member = await prisma.member.findFirst({
      where: { id: parsedM.data, tenantId: auth.tenantId },
    });
    if (!group || !member) return { success: false, error: "No encontrado en este club" };

    await prisma.memberGroup.upsert({
      where: { memberId_groupId: { memberId: member.id, groupId: group.id } },
      create: { memberId: member.id, groupId: group.id },
      update: {},
    });
    revalidatePath("/dashboard/settings/groups");
    revalidatePath("/dashboard/links");
    return { success: true };
  })();
}

export async function removeMemberFromGroup(
  groupId: string,
  memberId: string
): Promise<{ success: boolean; error?: string }> {
  return withActionLogging("removeMemberFromGroup", async () => {
    const auth = await checkStaffSession();
    if (!auth.ok) return { success: false, error: auth.error };

    const parsedG = IdSchema.safeParse(groupId);
    const parsedM = IdSchema.safeParse(memberId);
    if (!parsedG.success || !parsedM.success) return { success: false, error: "IDs inválidos" };

    try {
      await prisma.memberGroup.delete({
        where: { memberId_groupId: { memberId: parsedM.data, groupId: parsedG.data } },
      });
      revalidatePath("/dashboard/settings/groups");
      revalidatePath("/dashboard/links");
      return { success: true };
    } catch {
      return { success: false, error: "No se pudo remover miembro" };
    }
  })();
}

export async function getMemberGroups(memberId: string): Promise<string[]> {
  return withActionLogging("getMemberGroups", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return [];

    const parsedId = IdSchema.safeParse(memberId);
    if (!parsedId.success) return [];

    const memberGroups = await prisma.memberGroup.findMany({
      where: {
        memberId: parsedId.data,
        group: { tenantId: session.user.tenantId },
      },
      select: { groupId: true },
    });

    return memberGroups.map((mg) => mg.groupId);
  })();
}
