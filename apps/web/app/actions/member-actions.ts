"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { sendGuardianConsentEmail } from "../../lib/email";
import { calculateAge } from "../../lib/date-utils";
import { generateTempPassword } from "../../lib/password-utils";
import { canCreateMember } from "../../lib/plan-guard";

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
  error?: "PLAN_LIMIT_REACHED" | "BAD_REQUEST" | "INTERNAL_SERVER_ERROR" | string;
  message?: string;
  used?: number;
  limit?: number;
};

export const getMembers = withActionLogging("getMembers", async () => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return { success: false, error: "UNAUTHORIZED", data: null };

    const members = await prisma.member.findMany({
      where: { tenantId: session.user.tenantId },
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true } },
        badges: { include: { badge: true } },
        titles: { include: { title: true } },
        equippedFrame: { select: { styleKey: true } }
      }
    });

    return { success: true, error: null, data: members ?? [] };
  } catch (error) {
    logger.error("[getMembers] Error", { error: String(error) });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});

async function sendConsentNotice(email?: string | null, token?: string | null, name?: string) {
  if (email && token && name) {
    const consentUrl = `${process.env.NEXTAUTH_URL}/auth/consent?token=${token}`;
    await sendGuardianConsentEmail(email, consentUrl, name).catch(() => {});
  }
}

async function createMemberWithUser(
  data: z.infer<typeof MemberSchema>,
  tenantId: string,
  birthDate: Date | null,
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
      firstName: data.firstName, lastName: data.lastName, displayName: data.displayName || null,
      email: data.email || null, phone: data.phone || null, level: data.level, birthDate,
      guardianEmail: isMinor ? data.guardianEmail : null, guardianConsent: !isMinor,
      consentToken, consentStatus: isMinor ? "PENDING" : "VERIFIED",
      consentDate: isMinor ? null : new Date(), tenantId, userId: user.id
    }
  });

  if (isMinor) await sendConsentNotice(data.guardianEmail, consentToken, data.firstName);
  return { member, tempPassword, email: data.email! };
}

async function createMemberOnly(
  data: z.infer<typeof MemberSchema>,
  tenantId: string,
  birthDate: Date | null,
  isMinor: boolean
) {
  const consentToken = isMinor ? crypto.randomUUID() : null;
  const member = await prisma.member.create({
    data: {
      firstName: data.firstName, lastName: data.lastName, displayName: data.displayName || null,
      email: data.email || null, phone: data.phone || null, level: data.level, birthDate,
      guardianEmail: isMinor ? data.guardianEmail : null, guardianConsent: !isMinor,
      consentToken, consentStatus: isMinor ? "PENDING" : "VERIFIED",
      consentDate: isMinor ? null : new Date(), tenantId
    }
  });

  if (isMinor) await sendConsentNotice(data.guardianEmail, consentToken, data.firstName);
  return { member };
}

async function executeMemberCreation(
  data: z.infer<typeof MemberSchema>,
  tenantId: string,
  birthDate: Date | null,
  isMinor: boolean
): Promise<MemberState> {
  if (data.createUserAccount) {
    if (!data.email?.trim()) return { errors: { email: ["El email es obligatorio para crear la cuenta de usuario."] } };
    const existing = await prisma.user.findFirst({ where: { email: data.email, tenantId } });
    if (existing) return { errors: { email: ["Ya existe un usuario con este correo electrónico."] } };

    const res = await createMemberWithUser(data, tenantId, birthDate, isMinor);
    revalidatePath("/dashboard/members");
    return { success: true, data: { memberId: res.member.id, tempPassword: res.tempPassword, memberEmail: res.email } };
  }

  const res = await createMemberOnly(data, tenantId, birthDate, isMinor);
  revalidatePath("/dashboard/members");
  return { success: true, data: { memberId: res.member.id } };
}

export const createMember = withActionLogging(
  "createMember",
  async (prevState: MemberState, formData: FormData): Promise<MemberState> => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId || !["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "")) {
        return { errors: { form: ["No tienes permisos para esta acción."] } };
      }

      const planCheck = await canCreateMember(session.user.tenantId);
      if (!planCheck.allowed) {
        return { success: false, error: "PLAN_LIMIT_REACHED", message: planCheck.reason, used: planCheck.used, limit: planCheck.limit };
      }

      const validated = MemberSchema.safeParse({
        firstName: formData.get("firstName"), lastName: formData.get("lastName"),
        birthDate: formData.get("birthDate") || undefined, guardianEmail: formData.get("guardianEmail") || undefined,
        email: formData.get("email") || undefined, phone: formData.get("phone") || undefined,
        displayName: formData.get("displayName") || undefined, level: formData.get("level") || 1,
        createUserAccount: formData.get("createUserAccount") === "true" || formData.get("createUserAccount") === "on"
      });
      if (!validated.success) return { errors: validated.error.flatten().fieldErrors };

      const data = validated.data;
      const birthDate = data.birthDate ? new Date(data.birthDate) : null;
      const consentAge = process.env.GUARDIAN_CONSENT_AGE ? Number(process.env.GUARDIAN_CONSENT_AGE) : 14;
      const isMinor = birthDate ? calculateAge(birthDate) < consentAge : false;

      if (isMinor && (!data.guardianEmail || !data.guardianEmail.trim())) {
        return { errors: { guardianEmail: [`El correo del tutor es obligatorio para menores de ${consentAge} años.`] } };
      }

      return await executeMemberCreation(data, session.user.tenantId, birthDate, isMinor);
    } catch (error) {
      logger.error("[createMember] Error", { error: String(error) });
      return { errors: { form: ["Error al guardar el miembro en la base de datos."] } };
    }
  }
);

export const createMemberAction = createMember;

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
      if (isExpired) return { success: false, error: "TOKEN_EXPIRED", data: null };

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

export const deleteMember = withActionLogging("deleteMember", async (id: string) => {
  try {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !["ADMIN", "OWNER"].includes(session.user.role ?? "")) {
      return { success: false, error: "UNAUTHORIZED", data: null };
    }
    const existing = await prisma.member.findFirst({
      where: { id, tenantId: session.user.tenantId },
      select: { id: true },
    });
    if (!existing) {
      return { success: false, error: "NOT_FOUND", data: null };
    }
    await prisma.member.delete({ where: { id: existing.id } });
    revalidatePath("/dashboard/members");
    return { success: true, error: null, data: null };
  } catch (error) {
    logger.error("[deleteMember] Error al eliminar deportista", error, { memberId: id });
    return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
  }
});
