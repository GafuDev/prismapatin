import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { requireRole } from "../../../../lib/permissions";
import { getExercisesAction } from "@repo/exercise/actions";
import { ExerciseManager } from "@repo/exercise/components";

export const dynamic = "force-dynamic";

export default async function TrainingExercisesPage() {
  const session = await getServerSession(authOptions);
  requireRole(session, ["COACH", "ADMIN", "OWNER"], "/dashboard/profile");

  const result = await getExercisesAction();
  const exercises = result.data ?? [];

  return (
    <ExerciseManager
      exercises={JSON.parse(JSON.stringify(exercises))}
      canCreate={["COACH", "ADMIN", "OWNER"].includes(session!.user.role ?? "")}
    />
  );
}
