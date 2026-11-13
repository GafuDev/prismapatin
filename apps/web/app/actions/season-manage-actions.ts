"use server";

import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";

export interface SeasonInput {
  name: string;
  description?: string;
  startsAt: string | Date;
  endsAt: string | Date;
}

// Helper para validar permisos de administración de temporadas
function checkSeasonPermissions(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["ADMIN", "OWNER"].includes(session.user.role ?? "");
}

/**
 * createSeasonAction
 */
export const createSeasonAction = withActionLogging(
  "createSeasonAction",
  async (data: SeasonInput) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkSeasonPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const startsAt = new Date(data.startsAt);
      const endsAt = new Date(data.endsAt);

      if (isNaN(startsAt.getTime()) || isNaN(endsAt.getTime())) {
        return { success: false, error: "Fechas inválidas", data: null };
      }

      if (endsAt <= startsAt) {
        return { success: false, error: "La fecha de término debe ser posterior al inicio", data: null };
      }

      const season = await prisma.season.create({
        data: {
          tenantId: session!.user.tenantId,
          name: data.name,
          description: data.description || null,
          startsAt,
          endsAt
        }
      });

      revalidatePath("/dashboard/seasons");
      revalidatePath("/dashboard/seasons/manage");
      return { success: true, error: null, data: season };
    } catch (error) {
      logger.error("[createSeasonAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * updateSeasonAction
 */
export const updateSeasonAction = withActionLogging(
  "updateSeasonAction",
  async (id: string, data: Partial<SeasonInput>) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkSeasonPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const season = await prisma.season.findFirst({
        where: { id, tenantId: session!.user.tenantId }
      });
      if (!season) return { success: false, error: "NOT_FOUND", data: null };

      const startsAt = data.startsAt ? new Date(data.startsAt) : undefined;
      const endsAt = data.endsAt ? new Date(data.endsAt) : undefined;

      const updated = await prisma.season.update({
        where: { id: season.id },
        data: {
          name: data.name ?? undefined,
          description: data.description !== undefined ? data.description : undefined,
          startsAt,
          endsAt
        }
      });

      revalidatePath("/dashboard/seasons");
      revalidatePath("/dashboard/seasons/manage");
      return { success: true, error: null, data: updated };
    } catch (error) {
      logger.error("[updateSeasonAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

/**
 * deleteSeasonAction
 */
export const deleteSeasonAction = withActionLogging(
  "deleteSeasonAction",
  async (id: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkSeasonPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      await prisma.season.delete({
        where: { id, tenantId: session!.user.tenantId }
      });

      revalidatePath("/dashboard/seasons");
      revalidatePath("/dashboard/seasons/manage");
      return { success: true, error: null, data: null };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);
