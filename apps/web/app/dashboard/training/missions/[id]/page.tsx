import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { redirect, notFound } from "next/navigation";
import { getExercisesAction } from "@repo/exercise/actions";
import MissionBuilder from "../../../../../components/missions/MissionBuilder";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TrainingEditMissionPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
    redirect("/dashboard/missions");
  }

  const { id } = await params;
  const mission = await prisma.mission.findFirst({
    where: { id, tenantId: session.user.tenantId },
    include: {
      exercises: {
        orderBy: { order: "asc" },
        include: { exercise: { select: { name: true } } },
      },
    },
  });
  if (!mission) notFound();

  const exercisesResult = await getExercisesAction();

  const initialExercises = mission.exercises.map((me) => ({
    id: me.id,
    exerciseId: me.exerciseId,
    customName: me.customName,
    exerciseName: me.exercise?.name ?? me.customName ?? "Ejercicio",
    sets: me.sets,
    reps: me.reps,
    durationSec: me.durationSec,
    restSec: me.restSec,
    order: me.order,
    notes: me.notes,
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/training/missions" className="p-2 rounded-xl hover:bg-slate-100">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900">{mission.name}</h1>
          <p className="text-xs text-slate-500">{mission.description}</p>
        </div>
      </div>
      <MissionBuilder
        missionId={mission.id}
        durationMinutes={mission.durationMinutes}
        initialExercises={JSON.parse(JSON.stringify(initialExercises))}
        availableExercises={JSON.parse(JSON.stringify(exercisesResult.data ?? []))}
      />
    </div>
  );
}
