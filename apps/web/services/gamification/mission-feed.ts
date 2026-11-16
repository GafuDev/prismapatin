import { emitIfMilestone } from "./feed-service";
import { formatTime } from "../../lib/format-time";

export interface EmitMissionParams {
  memberId: string;
  missionName: string;
  durationSeconds: number;
  xpReward: number;
  rpe?: number | null;
}

export async function emitMissionCompletedPost(params: EmitMissionParams): Promise<void> {
  const { memberId, missionName, durationSeconds, xpReward, rpe } = params;
  const timeStr = formatTime(durationSeconds);
  const rpeStr = rpe ? ` · RPE ${rpe}/10` : "";

  await emitIfMilestone(memberId, {
    type: "MISSION_APPROVED",
    title: `¡Misión completada! 🏆`,
    subtitle: `${missionName} · ${timeStr}${rpeStr} · +${xpReward} XP`,
    icon: "🏆",
  }).catch(() => {});
}
