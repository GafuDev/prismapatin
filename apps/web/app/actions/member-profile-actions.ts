"use server";

import bcrypt from "bcryptjs";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { validatePasswordComplexity } from "../../lib/password-utils";

export interface UpdateMemberInput {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  phone?: string;
  bio?: string;
  level?: number;
}

// Helper para validar permisos de edición de nombres según el rol
function checkNameEditPermissions(
  role: string,
  hasUserAccount: boolean,
  currentFirst: string,
  currentLast: string,
  newFirst?: string,
  newLast?: string
): { allowed: boolean; error?: string } {
  if (role === "MEMBER") {
    if ((newFirst && newFirst !== currentFirst) || (newLast && newLast !== currentLast)) {
      return { allowed: false, error: "Las personas deportistas no pueden modificar su nombre legal." };
    }
  }

  if (role === "COACH" && hasUserAccount) {
    if ((newFirst && newFirst !== currentFirst) || (newLast && newLast !== currentLast)) {
      return {
        allowed: false,
        error: "Un coach no puede modificar el nombre de deportistas con cuenta activa. Solicítalo a un Administrador."
      };
    }
  }

  return { allowed: true };
}

/**
 * updateMemberAction
 * Actualiza los datos de la ficha del miembro respetando las reglas de RBAC.
 */
export const updateMemberAction = withActionLogging(
  "updateMemberAction",
  async (memberId: string, data: UpdateMemberInput) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const member = await prisma.member.findFirst({
        where: { id: memberId, tenantId: session.user.tenantId }
      });
      if (!member) {
        return { success: false, error: "NOT_FOUND", data: null };
      }

      if (session.user.role === "MEMBER" && member.userId !== session.user.id) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const permCheck = checkNameEditPermissions(
        session.user.role ?? "",
        Boolean(member.userId),
        member.firstName,
        member.lastName,
        data.firstName,
        data.lastName
      );

      if (!permCheck.allowed) {
        return { success: false, error: permCheck.error, data: null };
      }

      const updated = await prisma.member.update({
        where: { id: member.id },
        data: {
          firstName: session.user.role === "MEMBER" ? undefined : data.firstName || undefined,
          lastName: session.user.role === "MEMBER" ? undefined : data.lastName || undefined,
          displayName: data.displayName !== undefined ? data.displayName : undefined,
          phone: data.phone !== undefined ? data.phone : undefined,
          bio: data.bio !== undefined ? data.bio : undefined,
          level: session.user.role === "MEMBER" ? undefined : data.level || undefined
        }
      });

      revalidatePath("/dashboard/members");
      revalidatePath(`/dashboard/members/${memberId}`);
      revalidatePath("/dashboard/profile");

      return { success: true, error: null, data: updated };
    } catch (error) {
      logger.error("[updateMemberAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * changePasswordAction
 * Permite cambiar la contraseña validando la anterior y la complejidad mínima.
 */
export const changePasswordAction = withActionLogging(
  "changePasswordAction",
  async (data: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.id) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      if (data.newPassword !== data.confirmPassword) {
        return { success: false, error: "Las contraseñas no coinciden.", data: null };
      }

      const complexity = validatePasswordComplexity(data.newPassword);
      if (!complexity.valid) {
        return { success: false, error: complexity.message, data: null };
      }

      const user = await prisma.user.findUnique({
        where: { id: session.user.id }
      });
      if (!user || !user.passwordHash) {
        return { success: false, error: "Usuario no encontrado.", data: null };
      }

      const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
      if (!isValid) {
        return { success: false, error: "La contraseña actual es incorrecta.", data: null };
      }

      const newHash = await bcrypt.hash(data.newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash }
      });

      return { success: true, error: null, data: null };
    } catch (error) {
      logger.error("[changePasswordAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

