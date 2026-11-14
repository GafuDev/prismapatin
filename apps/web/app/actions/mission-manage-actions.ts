"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";
import { canCreateMission } from "../../lib/plan-guard";

export type MissionType = "DAILY" | "WEEKLY" | "SPECIAL";

export interface MissionInput {
  name: string;
  description: string;
  type: MissionType;
  xpReward: number;
  isActive?: boolean;
}

function checkMissionPermissions(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "");
}

function revalidateMissionPaths() {
  revalidatePath("/dashboard/missions");
  revalidatePath("/dashboard/missions/manage");
}

export const createMissionAction = withActionLogging(
  "createMissionAction",
  async (data: MissionInput) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const planCheck = await canCreateMission(session!.user.tenantId, data.type);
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

      const mission = await prisma.mission.create({
        data: {
          tenantId: session!.user.tenantId,
          name: data.name,
          description: data.description,
          type: data.type,
          xpReward: data.xpReward,
          isActive: data.isActive ?? true
        }
      });

      revalidateMissionPaths();
      return { success: true, error: null, data: mission };
    } catch (error) {
      logger.error("[createMissionAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

export const updateMissionAction = withActionLogging(
  "updateMissionAction",
  async (id: string, data: Partial<MissionInput>) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const mission = await prisma.mission.findFirst({
        where: { id, tenantId: session!.user.tenantId }
      });
      if (!mission) return { success: false, error: "NOT_FOUND", data: null };

      const updated = await prisma.mission.update({
        where: { id: mission.id },
        data: {
          name: data.name ?? undefined,
          description: data.description ?? undefined,
          type: data.type ?? undefined,
          xpReward: data.xpReward ?? undefined,
          isActive: data.isActive !== undefined ? data.isActive : undefined
        }
      });

      revalidateMissionPaths();
      return { success: true, error: null, data: updated };
    } catch (error) {
      logger.error("[updateMissionAction] Error", { error: String(error) });
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

export const toggleMissionAction = withActionLogging(
  "toggleMissionAction",
  async (id: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      const mission = await prisma.mission.findFirst({
        where: { id, tenantId: session!.user.tenantId }
      });
      if (!mission) return { success: false, error: "NOT_FOUND", data: null };

      const updated = await prisma.mission.update({
        where: { id: mission.id },
        data: { isActive: !mission.isActive }
      });

      revalidateMissionPaths();
      return { success: true, error: null, data: updated };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);

export const deleteMissionAction = withActionLogging(
  "deleteMissionAction",
  async (id: string) => {
    try {
      const session = (await getServerSession(authOptions)) as Session | null;
      if (!checkMissionPermissions(session)) {
        return { success: false, error: "UNAUTHORIZED", data: null };
      }

      await prisma.mission.delete({
        where: { id, tenantId: session!.user.tenantId }
      });

      revalidateMissionPaths();
      return { success: true, error: null, data: null };
    } catch {
      return { success: false, error: "INTERNAL_SERVER_ERROR", data: null };
    }
  }
);
