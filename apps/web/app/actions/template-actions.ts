"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidateTrainingTemplates, revalidateTrainingMissions } from "../../lib/revalidate";
import { withActionLogging } from "@repo/logger/server";

// Schema para UN ejercicio dentro de una plantilla
const templateExerciseItemSchema = z.object({
  exerciseId: z.string().optional(),
  customName: z.string().optional(),
  sets: z.coerce.number().int().min(1).max(20),
  reps: z.coerce.number().int().min(1).max(500).optional(),
  durationSec: z.coerce.number().int().min(5).max(3600).optional(),
  restSec: z.coerce.number().int().min(0).max(600),
  notes: z.string().max(200).optional(),
});

// Schema para la PLANTILLA completa
const templateInputSchema = z.object({
  name: z.string().min(3).max(80),
  description: z.string().max(300).optional(),
  type: z.enum(["DAILY", "WEEKLY", "SPECIAL"]),
  xpReward: z.coerce.number().int().min(1).max(500),
  durationMinutes: z.coerce.number().int().min(1).max(180).optional(),
  icon: z.string().max(4).optional(),
  category: z.enum(["TRAINING", "TECHNIQUE", "OTHER"]).optional(),
  exercises: z.array(templateExerciseItemSchema).min(1),
});

export type CreateTemplateResult =
  | { success: true; templateId: string }
  | { success: false; error: "DUPLICATE_NAME"; existingId: string }
  | { success: false; error: string };

async function getAuthorizedSession() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) return { session: null, error: "UNAUTHORIZED" as const };
  if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
    return { session: null, error: "FORBIDDEN" as const };
  }
  return { session, error: null };
}

async function findExistingTemplate(tenantId: string, name: string) {
  return prisma.missionTemplate.findFirst({
    where: { tenantId, name },
    select: { id: true },
  });
}

async function executeCreateTemplate(
  tenantId: string,
  data: z.infer<typeof templateInputSchema>
): Promise<CreateTemplateResult> {
  const existing = await findExistingTemplate(tenantId, data.name);
  if (existing) return { success: false, error: "DUPLICATE_NAME", existingId: existing.id };

  const created = await prisma.missionTemplate.create({
    data: {
      tenantId,
      name: data.name,
      description: data.description ?? null,
      type: data.type,
      xpReward: data.xpReward,
      durationMinutes: data.durationMinutes ?? null,
      icon: data.icon ?? null,
      category: data.category ?? "OTHER",
      exercises: data.exercises as never,
    },
  });
  return { success: true, templateId: created.id };
}

export async function createCustomTemplateAction(input: unknown): Promise<CreateTemplateResult> {
  return withActionLogging("createCustomTemplateAction", async (): Promise<CreateTemplateResult> => {
    try {
      const { session, error } = await getAuthorizedSession();
      if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

      const parsed = templateInputSchema.safeParse(input);
      if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

      const result = await executeCreateTemplate(session.user.tenantId, parsed.data);
      if (result.success) revalidateTrainingTemplates();
      return result;
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}

export async function updateCustomTemplateAction(templateId: string, input: unknown) {
  return withActionLogging("updateCustomTemplateAction", async () => {
    try {
      const { session, error } = await getAuthorizedSession();
      if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

      const existing = await prisma.missionTemplate.findFirst({
        where: { id: templateId, tenantId: session.user.tenantId },
      });
      if (!existing) return { success: false, error: "NOT_FOUND" };

      const parsed = templateInputSchema.safeParse(input);
      if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

      await prisma.missionTemplate.update({
        where: { id: templateId },
        data: {
          name: parsed.data.name,
          description: parsed.data.description ?? null,
          type: parsed.data.type,
          xpReward: parsed.data.xpReward,
          durationMinutes: parsed.data.durationMinutes ?? null,
          icon: parsed.data.icon ?? null,
          category: parsed.data.category ?? existing.category,
          exercises: parsed.data.exercises as never,
        },
      });
      revalidateTrainingTemplates();
      return { success: true };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}

export async function deleteCustomTemplateAction(templateId: string) {
  return withActionLogging("deleteCustomTemplateAction", async () => {
    try {
      const { session, error } = await getAuthorizedSession();
      if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

      const existing = await prisma.missionTemplate.findFirst({
        where: { id: templateId, tenantId: session.user.tenantId },
      });
      if (!existing) return { success: false, error: "NOT_FOUND" };

      await prisma.missionTemplate.delete({ where: { id: templateId } });
      revalidateTrainingTemplates();
      return { success: true };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}

export async function applyCustomTemplateAction(templateId: string) {
  return withActionLogging("applyCustomTemplateAction", async () => {
    try {
      const { session, error } = await getAuthorizedSession();
      if (error || !session) return { success: false, error: error ?? "UNAUTHORIZED" };

      const tpl = await prisma.missionTemplate.findFirst({
        where: { id: templateId, tenantId: session.user.tenantId },
      });
      if (!tpl) return { success: false, error: "NOT_FOUND" };

      const tplExercises = tpl.exercises as unknown as Array<
        z.infer<typeof templateExerciseItemSchema>
      >;

      const mission = await prisma.mission.create({
        data: {
          tenantId: session.user.tenantId,
          name: tpl.name,
          description: tpl.description ?? "",
          type: tpl.type,
          xpReward: tpl.xpReward,
          durationMinutes: tpl.durationMinutes,
          templateName: tpl.id,
          category: tpl.category,
          isActive: false,
          exercises: {
            create: tplExercises.map((e, index) => ({
              exerciseId: e.exerciseId ?? null,
              customName: e.customName ?? null,
              sets: e.sets,
              reps: e.reps ?? null,
              durationSec: e.durationSec ?? null,
              restSec: e.restSec,
              notes: e.notes ?? null,
              order: index,
            })),
          },
        },
      });
      revalidateTrainingTemplates();
      revalidateTrainingMissions(mission.id);
      return { success: true, missionId: mission.id };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}