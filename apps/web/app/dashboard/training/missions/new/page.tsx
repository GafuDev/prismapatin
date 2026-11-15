import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";
import { getExercisesAction } from "@repo/exercise/actions";
import NewMissionForm from "../../../../../components/missions/NewMissionForm";

export const dynamic = "force-dynamic";

export default async function TrainingNewMissionPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  if (!["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "")) {
    redirect("/dashboard/missions");
  }

  const exercisesResult = await getExercisesAction();

  return (
    <NewMissionForm
      availableExercises={JSON.parse(JSON.stringify(exercisesResult.data ?? []))}
    />
  );
}
