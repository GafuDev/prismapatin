"use server";

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";

export interface UpdateClubProfileInput {
  description?: string;
  city?: string;
  country?: string;
  website?: string;
  instagramUrl?: string;
  phone?: string;
  contactEmail?: string;
  foundedYear?: number;
  logoUrl?: string;
}

/**
 * updateClubProfileAction
 * Permite al OWNER actualizar la información institucional del club.
 * El nombre y slug son inmutables por diseño (solo super admin).
 */
export const updateClubProfileAction = withActionLogging(
  "updateClubProfileAction",
  async (data: UpdateClubProfileInput) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!session?.user?.tenantId || session.user.role !== "OWNER") {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const updated = await prisma.tenant.update({
        where: { id: session.user.tenantId },
        data: {
          description: data.description !== undefined ? data.description : undefined,
          city: data.city !== undefined ? data.city : undefined,
          country: data.country !== undefined ? data.country : undefined,
          website: data.website !== undefined ? data.website : undefined,
          instagramUrl: data.instagramUrl !== undefined ? data.instagramUrl : undefined,
          phone: data.phone !== undefined ? data.phone : undefined,
          contactEmail: data.contactEmail !== undefined ? data.contactEmail : undefined,
          foundedYear: data.foundedYear !== undefined ? data.foundedYear : undefined,
          logoUrl: data.logoUrl !== undefined ? data.logoUrl : undefined
        }
      });

      logger.info("Perfil de club actualizado", { tenantId: session.user.tenantId });
      revalidatePath("/dashboard/settings/profile");
      revalidatePath("/dashboard");

      return { success: true, error: null, data: updated };
    } catch (error) {
      logger.error("[updateClubProfileAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

