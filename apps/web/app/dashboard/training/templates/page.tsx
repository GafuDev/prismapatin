import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { redirect } from "next/navigation";
import { getExercisesAction } from "@repo/exercise/actions";
import { MISSION_TEMPLATES } from "../../../../lib/mission-templates";
import TemplatesManager from "../../../../components/training/TemplatesManager";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");

  const custom = await prisma.missionTemplate.findMany({
    where: { tenantId: session.user.tenantId, isActive: true },
    orderBy: { createdAt: "desc" },
  });

  const exercisesResult = await getExercisesAction();

  const systemTemplates = MISSION_TEMPLATES.map((t) => ({
    id: `system-${t.key}`,
    key: t.key,
    name: t.name,
    description: t.description,
    type: t.type,
    xpReward: t.xpReward,
    durationMinutes: t.durationMinutes,
    icon: t.icon,
    category: t.category,
    exercisesCount: t.exercises.length,
    isSystem: true,
  }));

  const customTemplates = custom.map((t) => ({
  id: t.id,
  key: null,
  name: t.name,
  description: t.description,
  type: t.type,
  xpReward: t.xpReward,
  durationMinutes: t.durationMinutes,
  icon: t.icon,
  category: t.category,
  exercisesCount: (t.exercises as unknown[]).length,
  exercises: (t.exercises as Array<{
    exerciseId?: string;
    customName?: string;
    sets: number;
    reps?: number;
    durationSec?: number;
    restSec: number;
    notes?: string;
  }>).map((e) => ({
    exerciseId: e.exerciseId,
    name: e.customName ?? "Ejercicio",
    sets: e.sets,
    reps: e.reps,
    durationSec: e.durationSec,
    restSec: e.restSec,
    notes: e.notes,
  })),
  isSystem: false,
}));

  return (
    <TemplatesManager
      systemTemplates={systemTemplates}
      customTemplates={JSON.parse(JSON.stringify(customTemplates))}
      availableExercises={JSON.parse(JSON.stringify(exercisesResult.data ?? []))}
    />
  );
}
