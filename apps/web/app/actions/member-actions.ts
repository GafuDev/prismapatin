"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { sendGuardianConsentEmail } from "../../lib/email";
import { calculateAge } from "../../lib/date-utils";
import { generateTempPassword } from "../../lib/password-utils";

const MemberSchema = z.object({
  firstName: z.string().min(2, "El nombre es obligatorio"),
  lastName: z.string().min(2, "El apellido es obligatorio"),
  birthDate: z.string().optional(),
  guardianEmail: z.string().email("Email del tutor inválido").optional().or(z.literal("")),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  displayName: z.string().optional().or(z.literal("")),
  level: z.coerce.number().min(1).max(10).default(1),
  createUserAccount: z.coerce.boolean().default(false)
});

export type MemberState = {
  success?: boolean;
  data?: {
    memberId?: string;
    tempPassword?: string;
    memberEmail?: string;
  };
  errors?: {
    firstName?: string[];
    lastName?: string[];
    birthDate?: string[];
    guardianEmail?: string[];
    email?: string[];
    phone?: string[];
    displayName?: string[];
    level?: string[];
    form?: string[];
  };
};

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
    logger.error("[getMembers] Error", { error: String(error) });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

// Helper para crear cuenta de usuario y miembro
async function createMemberWithUser(
  data: z.infer<typeof MemberSchema>,
  tenantId: string,
  parsedBirthDate: Date | null,
  isMinor: boolean
) {
  const tempPassword = generateTempPassword();
  const passwordHash = await bcrypt.hash(tempPassword, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email!,
      name: data.displayName || `${data.firstName} ${data.lastName}`,
      passwordHash,
      role: "MEMBER",
      tenantId
    }
  });

  const consentToken = isMinor ? crypto.randomUUID() : null;
  const member = await prisma.member.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      displayName: data.displayName || null,
      email: data.email || null,
      phone: data.phone || null,
      level: data.level,
      birthDate: parsedBirthDate,
      guardianEmail: isMinor ? data.guardianEmail : null,
      guardianConsent: !isMinor,
      consentToken,
      consentStatus: isMinor ? "PENDING" : "VERIFIED",
      consentDate: isMinor ? null : new Date(),
      tenantId,
      userId: user.id
    }
  });

  if (isMinor && data.guardianEmail && consentToken) {
    const consentUrl = `${process.env.NEXTAUTH_URL}/auth/consent?token=${consentToken}`;
    await sendGuardianConsentEmail(data.guardianEmail, consentUrl, data.firstName).catch(() => {});
  }

  return { member, tempPassword, email: data.email! };
}

// Helper para crear solo miembro sin usuario
async function createMemberOnly(
  data: z.infer<typeof MemberSchema>,
  tenantId: string,
  parsedBirthDate: Date | null,
  isMinor: boolean
) {
  const consentToken = isMinor ? crypto.randomUUID() : null;
  const member = await prisma.member.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      displayName: data.displayName || null,
      email: data.email || null,
      phone: data.phone || null,
      level: data.level,
      birthDate: parsedBirthDate,
      guardianEmail: isMinor ? data.guardianEmail : null,
      guardianConsent: !isMinor,
      consentToken,
      consentStatus: isMinor ? "PENDING" : "VERIFIED",
      consentDate: isMinor ? null : new Date(),
      tenantId
    }
  });

  if (isMinor && data.guardianEmail && consentToken) {
    const consentUrl = `${process.env.NEXTAUTH_URL}/auth/consent?token=${consentToken}`;
    await sendGuardianConsentEmail(data.guardianEmail, consentUrl, data.firstName).catch(() => {});
  }

  return { member };
}

/**
 * createMember / createMemberAction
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

      const validatedFields = MemberSchema.safeParse({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        birthDate: formData.get("birthDate") || undefined,
        guardianEmail: formData.get("guardianEmail") || undefined,
        email: formData.get("email") || undefined,
        phone: formData.get("phone") || undefined,
        displayName: formData.get("displayName") || undefined,
        level: formData.get("level") || 1,
        createUserAccount: formData.get("createUserAccount") === "true" || formData.get("createUserAccount") === "on"
      });

      if (!validatedFields.success) {
        return { errors: validatedFields.error.flatten().fieldErrors };
      }

      const data = validatedFields.data;
      const parsedBirthDate = data.birthDate ? new Date(data.birthDate) : null;
      const consentAge = process.env.GUARDIAN_CONSENT_AGE ? Number(process.env.GUARDIAN_CONSENT_AGE) : 14;
      const isMinor = parsedBirthDate ? calculateAge(parsedBirthDate) < consentAge : false;

      if (isMinor && (!data.guardianEmail || data.guardianEmail.trim() === "")) {
        return { errors: { guardianEmail: [`El correo del tutor es obligatorio para menores de ${consentAge} años.`] } };
      }

      if (data.createUserAccount) {
        if (!data.email || data.email.trim() === "") {
          return { errors: { email: ["El email es obligatorio para crear la cuenta de usuario."] } };
        }
        const existing = await prisma.user.findFirst({
          where: { email: data.email, tenantId: session.user.tenantId }
        });
        if (existing) {
          return { errors: { email: ["Ya existe un usuario con este correo electrónico."] } };
        }
        const res = await createMemberWithUser(data, session.user.tenantId, parsedBirthDate, isMinor);
        revalidatePath("/dashboard/members");
        return { success: true, data: { memberId: res.member.id, tempPassword: res.tempPassword, memberEmail: res.email } };
      }

      const res = await createMemberOnly(data, session.user.tenantId, parsedBirthDate, isMinor);
      revalidatePath("/dashboard/members");
      return { success: true, data: { memberId: res.member.id } };
    } catch (error) {
      logger.error("[createMember] Error", { error: String(error) });
      return { errors: { form: ["Error al guardar el miembro en la base de datos."] } };
    }
  }
);

export const createMemberAction = createMember;

/**
 * verifyGuardianConsentAction
 */
export const verifyGuardianConsentAction = withActionLogging(
  "verifyGuardianConsentAction",
  async (token: string) => {
    try {
      if (!token) return { success: false, error: "INVALID_TOKEN", data: null };
      const member = await prisma.member.findUnique({ where: { consentToken: token } });
      if (!member || member.consentStatus !== "PENDING") {
        return { success: false, error: "INVALID_TOKEN", data: null };
      }
      const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      const isExpired = Date.now() - member.createdAt.getTime() > maxAgeMs;
      if (isExpired) {
        return { success: false, error: "TOKEN_EXPIRED", data: null };
      }
      const updated = await prisma.member.update({
        where: { id: member.id },
        data: { guardianConsent: true, consentStatus: "VERIFIED", consentDate: new Date(), consentToken: null }
      });
      return { success: true, error: null, data: { memberId: updated.id } };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * revokeGuardianConsentAction
 */
export const revokeGuardianConsentAction = withActionLogging(
  "revokeGuardianConsentAction",
  async (memberId: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId || !["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }
      await prisma.member.update({
        where: { id: memberId },
        data: { guardianConsent: false, consentStatus: "REVOKED", consentDate: null }
      });
      revalidatePath("/dashboard/members");
      return { success: true, error: null, data: null };
    } catch {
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
    await prisma.member.delete({ where: { id, tenantId: session.user.tenantId } });
    revalidatePath("/dashboard/members");
    return { success: true, error: null, data: null };
  } catch {
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});
