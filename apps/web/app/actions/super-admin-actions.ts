/**
 * super-admin-actions.ts — Server Actions para administración global multi-tenant.
 */
"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import type { PlanTier, Prisma } from "@repo/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { logger } from "@repo/logger";

export const updateTenantBrandingSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Formato hex inválido (#RRGGBB)"),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Formato hex inválido (#RRGGBB)"),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Formato hex inválido (#RRGGBB)"),
  logoUrl: z.string().url("URL de logo inválida").optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  country: z.string().length(2).optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  instagramUrl: z.string().url().optional().or(z.literal("")),
  phone: z.string().regex(/^\+?[1-9]\d{6,14}$/).optional().or(z.literal("")),
  contactEmail: z.string().email().optional().or(z.literal("")),
  foundedYear: z.number().int().min(1900).max(new Date().getFullYear()).optional().nullable(),
});

export type TenantBrandingInput = z.infer<typeof updateTenantBrandingSchema>;

const newTenantSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, "El slug solo permite minúsculas, números y guiones"),
  adminEmail: z.string().email("Correo de administrador inválido"),
  adminPassword: z.string().min(8).max(128, "Contraseña debe tener entre 8 y 128 caracteres"),
});

const updatePlanSchema = z.object({
  tenantId: z.string().cuid(),
  plan: z.enum(["BASIC", "PREMIUM", "ULTRA", "FEDERATED"]),
  planExpiresAt: z.string().datetime().optional(),
  limitsOverride: z.record(z.string(), z.unknown()).optional(),
});

async function verifySuperAdmin(): Promise<boolean> {
  const session = (await getServerSession(authOptions)) as Session | null;
  return Boolean(session?.user?.isSuperAdmin);
}

function buildBrandingUpdateData(data: TenantBrandingInput): Prisma.TenantUpdateInput {
  return {
    ...(data.name ? { name: data.name } : {}),
    primaryColor: data.primaryColor,
    secondaryColor: data.secondaryColor,
    accentColor: data.accentColor,
    logoUrl: data.logoUrl || null,
    description: data.description || null,
    city: data.city || null,
    country: data.country || null,
    website: data.website || null,
    instagramUrl: data.instagramUrl || null,
    phone: data.phone || null,
    contactEmail: data.contactEmail || null,
    foundedYear: data.foundedYear ?? null,
  };
}

// Actualiza los colores institucionales y logo de un tenant
export const updateTenantBranding = withActionLogging(
  "updateTenantBranding",
  async (
    arg1: string | (TenantBrandingInput & { tenantId: string }),
    arg2?: TenantBrandingInput
  ) => {
    if (!(await verifySuperAdmin())) return { success: false, error: "FORBIDDEN" };

    const tenantId = typeof arg1 === "string" ? arg1 : arg1.tenantId;
    const rawData = typeof arg1 === "string" ? (arg2 ?? {}) : arg1;
    const parsed = updateTenantBrandingSchema.safeParse(rawData);
    if (!parsed.success || !tenantId) {
      return { success: false, error: "BAD_REQUEST", details: parsed.error?.issues };
    }

    await prisma.tenant.update({
      where: { id: tenantId },
      data: buildBrandingUpdateData(parsed.data),
    });

    revalidatePath("/super-admin");
    revalidatePath(`/super-admin/tenants/${tenantId}`);
    revalidatePath("/dashboard");
    return { success: true };
  }
);

// Crea un nuevo tenant junto con su usuario OWNER inicial en una transacción
export const createTenantWithOwner = withActionLogging(
  "createTenantWithOwner",
  async (data: { name: string; slug: string; adminEmail: string; adminPassword: string }) => {
    if (!(await verifySuperAdmin())) {
      return { success: false, error: "FORBIDDEN" };
    }

    const parsed = newTenantSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: "BAD_REQUEST", details: parsed.error.issues };
    }

    const { hash } = await import("bcryptjs");
    const passwordHash = await hash(parsed.data.adminPassword, 10);

    try {
      const tenant = await prisma.tenant.create({
        data: {
          name: parsed.data.name,
          slug: parsed.data.slug,
          users: {
            create: {
              email: parsed.data.adminEmail.toLowerCase(),
              name: `${parsed.data.name} Admin`,
              passwordHash,
              role: "OWNER",
            },
          },
        },
      });

      revalidatePath("/super-admin");
      return { success: true, data: { tenantId: tenant.id } };
    } catch {
      return { success: false, error: "slug_already_exists" };
    }
  }
);

async function applyTenantPlanUpdate(data: z.infer<typeof updatePlanSchema>) {
  await prisma.tenant.update({
    where: { id: data.tenantId },
    data: {
      plan: data.plan as PlanTier,
      planExpiresAt: data.planExpiresAt ? new Date(data.planExpiresAt) : null,
      limitsOverride: (data.limitsOverride as Prisma.InputJsonValue) ?? undefined,
    },
  });
  logger.info("Plan del tenant actualizado", { tenantId: data.tenantId, plan: data.plan });
}

function revalidatePlanPaths(tenantId: string) {
  revalidatePath("/super-admin");
  revalidatePath(`/super-admin/tenants/${tenantId}`);
  revalidatePath("/dashboard");
}

// Actualiza el plan y límites de un tenant desde super admin
export const updateTenantPlan = withActionLogging(
  "updateTenantPlan",
  async (input: z.infer<typeof updatePlanSchema>) => {
    try {
      if (!(await verifySuperAdmin())) return { success: false, error: "FORBIDDEN" };
      const parsed = updatePlanSchema.safeParse(input);
      if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

      await applyTenantPlanUpdate(parsed.data);
      revalidatePlanPaths(parsed.data.tenantId);
      return { success: true };
    } catch (error) {
      logger.error("[updateTenantPlan] Error", { error });
      return { success: false, error: "INTERNAL_SERVER_ERROR" };
    }
  }
);
