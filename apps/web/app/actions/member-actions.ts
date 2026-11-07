"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { sendGuardianConsentEmail } from "../../lib/email";

const MemberSchema = z.object({
  firstName: z.string().min(2, "El nombre es obligatorio"),
  lastName: z.string().min(2, "El apellido es obligatorio"),
  birthDate: z.string().optional(),
  guardianEmail: z.string().email("Email del tutor inválido").optional().or(z.literal(""))
});

export type MemberState = {
  success?: boolean;
  errors?: {
    firstName?: string[];
    lastName?: string[];
    birthDate?: string[];
    guardianEmail?: string[];
    form?: string[];
  };
};

/**
 * Calcula la edad en base a la fecha de nacimiento.
 */
export function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

/**
 * getMembers
 */
export const getMembers = withActionLogging("getMembers", async () => {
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
});

/**
 * createMember / createMemberAction
 * Exige guardianEmail si edad < GUARDIAN_CONSENT_AGE (default 14)
 */
export const createMember = withActionLogging(
  "createMember",
  async (prevState: MemberState, formData: FormData): Promise<MemberState> => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (
        !session?.user?.tenantId ||
        !["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")
      ) {
        return { errors: { form: ["No tienes permisos para esta acción."] } };
      }

      const rawBirthDate = formData.get("birthDate");
      const rawGuardianEmail = formData.get("guardianEmail");
      const consentAge = process.env.GUARDIAN_CONSENT_AGE
        ? Number(process.env.GUARDIAN_CONSENT_AGE)
        : 14;

      const validatedFields = MemberSchema.safeParse({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        birthDate: rawBirthDate || undefined,
        guardianEmail: rawGuardianEmail || undefined
      });

      if (!validatedFields.success) {
        return { errors: validatedFields.error.flatten().fieldErrors };
      }

      const { firstName, lastName, birthDate, guardianEmail } = validatedFields.data;
      const parsedBirthDate = birthDate ? new Date(birthDate) : null;
      const isMinor = parsedBirthDate ? calculateAge(parsedBirthDate) < consentAge : false;

      // Validación COPPA: menor de consentAge exige correo del tutor
      if (isMinor && (!guardianEmail || guardianEmail.trim() === "")) {
        return {
          errors: {
            guardianEmail: [`El correo del tutor es obligatorio para menores de ${consentAge} años.`]
          }
        };
      }

      const now = new Date();
      const consentToken = isMinor ? crypto.randomUUID() : null;
      const retentionLimit = isMinor
        ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
        : null;

      await prisma.member.create({
        data: {
          firstName,
          lastName,
          birthDate: parsedBirthDate,
          guardianEmail: isMinor ? guardianEmail : null,
          guardianConsent: !isMinor,
          consentToken,
          consentStatus: isMinor ? "PENDING" : "VERIFIED",
          consentDate: isMinor ? null : now,
          retentionLimit,
          tenantId: session.user.tenantId
        }
      });

      if (isMinor && guardianEmail && consentToken) {
        const consentUrl = `${process.env.NEXTAUTH_URL}/auth/consent?token=${consentToken}`;
        await sendGuardianConsentEmail(guardianEmail, consentUrl, firstName).catch(() => {
          // No bloquear la creación del miembro si el email falla
        });
      }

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
);

export const createMemberAction = createMember;

/**
 * verifyGuardianConsentAction
 * Token de un solo uso con expiración a los 7 días
 */
export const verifyGuardianConsentAction = withActionLogging(
  "verifyGuardianConsentAction",
  async (token: string) => {
    try {
      if (!token || typeof token !== "string") {
        return { success: false, error: "INVALID_TOKEN", data: null };
      }

      const member = await prisma.member.findUnique({
        where: { consentToken: token }
      });

      if (!member || member.consentStatus !== "PENDING") {
        return { success: false, error: "INVALID_TOKEN", data: null };
      }

      // Validar expiración de 7 días
      const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      const isExpired = Date.now() - member.createdAt.getTime() > maxAgeMs;
      if (isExpired) {
        return { success: false, error: "TOKEN_EXPIRED", data: null };
      }

      const updated = await prisma.member.update({
        where: { id: member.id },
        data: {
          guardianConsent: true,
          consentStatus: "VERIFIED",
          consentDate: new Date(),
          consentToken: null,
          retentionLimit: null
        }
      });

      logger.info("Consentimiento de tutor verificado", { memberId: updated.id });
      return { success: true, error: null, data: { memberId: updated.id } };
    } catch (error) {
      logger.error("[verifyGuardianConsentAction] Error", { error });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * revokeGuardianConsentAction
 * Revoca el consentimiento y desactiva el acceso de la menor
 */
export const revokeGuardianConsentAction = withActionLogging(
  "revokeGuardianConsentAction",
  async (memberId: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (
        !session?.user?.tenantId ||
        !["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")
      ) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const member = await prisma.member.findFirst({
        where: { id: memberId, tenantId: session.user.tenantId }
      });
      if (!member) {
        return { success: false, error: "NOT_FOUND", data: null };
      }

      await prisma.member.update({
        where: { id: member.id },
        data: {
          guardianConsent: false,
          consentStatus: "REVOKED",
          consentDate: null
        }
      });

      logger.info("Consentimiento revocado", { memberId, tenantId: session.user.tenantId });
      revalidatePath("/dashboard/members");
      return { success: true, error: null, data: null };
    } catch (error) {
      logger.error("[revokeGuardianConsentAction] Error", { error });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * deleteMember
 */
export const deleteMember = withActionLogging("deleteMember", async (id: string) => {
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
});
