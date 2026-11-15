"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";

const bannerInputSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(500).optional().or(z.literal("")),
  ctaLabel: z.string().max(50).optional().or(z.literal("")),
  ctaUrl: z.string().optional().or(z.literal("")),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color hexadecimal inválido"),
  icon: z.string().max(10).optional().or(z.literal("")),
  order: z.coerce.number().int().min(0).optional().default(0),
  startsAt: z.union([z.string(), z.date()]).optional().nullable(),
  endsAt: z.union([z.string(), z.date()]).optional().nullable(),
});

type BannerInput = z.infer<typeof bannerInputSchema>;

function parseDateOrNull(val: unknown): Date | null {
  if (!val) return null;
  const d = new Date(val as string | number | Date);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function requireBannerAccess(): Promise<Session | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) return null;
  const role = session.user.role ?? "";
  const isAuthorized = ["OWNER", "ADMIN"].includes(role) || session.user.isSuperAdmin;
  if (!isAuthorized) return null;
  return session;
}

async function insertBanner(tenantId: string, data: BannerInput) {
  const banner = await prisma.newsBanner.create({
    data: {
      tenantId,
      title: data.title,
      description: data.description?.trim() || null,
      ctaLabel: data.ctaLabel?.trim() || null,
      ctaUrl: data.ctaUrl?.trim() || null,
      color: data.color,
      icon: data.icon?.trim() || null,
      order: data.order ?? 0,
      startsAt: parseDateOrNull(data.startsAt),
      endsAt: parseDateOrNull(data.endsAt),
    },
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings/banners");
  return { success: true as const, bannerId: banner.id };
}

export async function createBannerAction(input: unknown) {
  return withActionLogging("createBannerAction", async () => {
    const session = await requireBannerAccess();
    if (!session) return { success: false as const, error: "FORBIDDEN" };

    const parsed = bannerInputSchema.safeParse(input);
    if (!parsed.success) return { success: false as const, error: "BAD_REQUEST" };

    return insertBanner(session.user.tenantId, parsed.data);
  })();
}

export async function updateBannerAction(bannerId: string, input: unknown) {
  return withActionLogging("updateBannerAction", async () => {
    const session = await requireBannerAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const parsed = bannerInputSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

    const existing = await prisma.newsBanner.findFirst({
      where: { id: bannerId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    await prisma.newsBanner.update({
      where: { id: bannerId },
      data: {
        title: parsed.data.title,
        description: parsed.data.description?.trim() || null,
        ctaLabel: parsed.data.ctaLabel?.trim() || null,
        ctaUrl: parsed.data.ctaUrl?.trim() || null,
        color: parsed.data.color,
        icon: parsed.data.icon?.trim() || null,
        order: parsed.data.order ?? 0,
        startsAt: parseDateOrNull(parsed.data.startsAt),
        endsAt: parseDateOrNull(parsed.data.endsAt),
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings/banners");
    return { success: true };
  })();
}

export async function toggleBannerAction(bannerId: string) {
  return withActionLogging("toggleBannerAction", async () => {
    const session = await requireBannerAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const existing = await prisma.newsBanner.findFirst({
      where: { id: bannerId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    const nextActive = !existing.isActive;
    await prisma.newsBanner.update({
      where: { id: bannerId },
      data: { isActive: nextActive },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings/banners");
    return { success: true, isActive: nextActive };
  })();
}

export async function deleteBannerAction(bannerId: string) {
  return withActionLogging("deleteBannerAction", async () => {
    const session = await requireBannerAccess();
    if (!session) return { success: false, error: "FORBIDDEN" };

    const existing = await prisma.newsBanner.findFirst({
      where: { id: bannerId, tenantId: session.user.tenantId },
    });
    if (!existing) return { success: false, error: "NOT_FOUND" };

    await prisma.newsBanner.delete({ where: { id: bannerId } });
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings/banners");
    return { success: true };
  })();
}
