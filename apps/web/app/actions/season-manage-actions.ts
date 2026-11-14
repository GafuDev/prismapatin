"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { canCreateSeason } from "../../lib/plan-guard";

export interface SeasonInput {
  name: string;
  description?: string;
  startsAt: string | Date;
  endsAt: string | Date;
}

function checkSeasonPermissions(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["ADMIN", "OWNER"].includes(session.user.role ?? "");
}

function revalidateSeasonPaths() {
  revalidatePath("/dashboard/seasons");
  revalidatePath("/dashboard/seasons/manage");
}

function validateSeasonDates(startsAt: Date, endsAt: Date): string | null {
  if (isNaN(startsAt.getTime()) || isNaN(endsAt.getTime())) return "Fechas inválidas";
  if (endsAt <= startsAt) return "La fecha de término debe ser posterior al inicio";
  return null;
}

export const createSeasonAction = withActionLogging(
  "createSeasonAction",
  async (data: SeasonInput) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkSeasonPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const planCheck = await canCreateSeason(session!.user.tenantId);
      if (!planCheck.allowed) {
        return {
          success: false,
          error: "PLAN_LIMIT_REACHED",
          message: planCheck.reason,
          used: planCheck.used,
          limit: planCheck.limit,
          data: null,
        };
      }

      const startsAt = new Date(data.startsAt);
      const endsAt = new Date(data.endsAt);
      const dateErr = validateSeasonDates(startsAt, endsAt);
      if (dateErr) return { success: false, error: dateErr, data: null };

      const season = await prisma.season.create({
        data: {
          tenantId: session!.user.tenantId,
          name: data.name,
          description: data.description || null,
          startsAt,
          endsAt
        }
      });

      revalidateSeasonPaths();
      return { success: true, error: null, data: season };
    } catch (error) {
      logger.error("[createSeasonAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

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

      revalidateSeasonPaths();
      return { success: true, error: null, data: updated };
    } catch (error) {
      logger.error("[updateSeasonAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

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

      revalidateSeasonPaths();
      return { success: true, error: null, data: null };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);
