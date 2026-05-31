"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";

const MemberSchema = z.object({
  firstName: z.string().min(2, "El nombre es obligatorio"),
  lastName: z.string().min(2, "El apellido es obligatorio"),
  birthDate: z.string().optional()
});

export type MemberState = {
  success?: boolean;
  errors?: {
    firstName?: string[];
    lastName?: string[];
    birthDate?: string[];
    form?: string[];
  };
};

/**
 * getMembers
 */
export async function getMembers() {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    const members = await prisma.member.findMany({
      where: { tenantId: session.user.tenantId },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true } },
        badges: { include: { badge: true } },
        titles: { include: { title: true } }
      }
    });

    return { success: true, error: null, data: members ?? [] };
  } catch (error) {
    logger.error("[getMembers] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}

/**
 * createMember
 */
export async function createMember(
  prevState: MemberState,
  formData: FormData
): Promise<MemberState> {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (
      !session?.user?.tenantId ||
      !["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")
    ) {
      return { errors: { form: ["No tienes permisos para esta acción."] } };
    }

    const validatedFields = MemberSchema.safeParse({
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      birthDate: formData.get("birthDate") || undefined
    });

    if (!validatedFields.success) {
      return { errors: validatedFields.error.flatten().fieldErrors };
    }

    await prisma.member.create({
      data: {
        ...validatedFields.data,
        birthDate: validatedFields.data.birthDate ? new Date(validatedFields.data.birthDate) : null,
        tenantId: session.user.tenantId
      }
    });

    logger.info("Miembro creado", { tenantId: session.user.tenantId, author: session.user.id });
    revalidatePath("/dashboard/members");
    return { success: true };
  } catch (error) {
    logger.error("[createMember] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { errors: { form: ["Error al guardar el miembro en la base de datos."] } };
  }
}

/**
 * deleteMember
 */
export async function deleteMember(id: string) {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !["ADMIN", "OWNER"].includes(session.user.role ?? "")) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }

    await prisma.member.delete({
      where: { id, tenantId: session.user.tenantId }
    });
    logger.info("Miembro eliminado", { memberId: id, tenantId: session.user.tenantId });
    revalidatePath("/dashboard/members");
    return { success: true, error: null, data: null };
  } catch (error) {
    logger.error("[deleteMember] Error", {
      error: error instanceof Error ? error.message : String(error)
    });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
}
