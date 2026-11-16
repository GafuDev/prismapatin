/**
 * mission-feed.test.ts — Pruebas unitarias para publicación de misiones en el feed.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { emitMissionCompletedPost } from "../services/gamification/mission-feed";
import { emitIfMilestone } from "../services/gamification/feed-service";

vi.mock("../services/gamification/feed-service", () => ({
  emitIfMilestone: vi.fn(),
}));

describe("V2.12E Mission Feed Post", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. emitMissionCompletedPost llama a emitIfMilestone con type MISSION_APPROVED y RPE", async () => {
    vi.mocked(emitIfMilestone).mockResolvedValueOnce(undefined as never);

    await emitMissionCompletedPost({
      memberId: "mem-123",
      missionName: "Circuito Fuerza",
      durationSeconds: 125,
      xpReward: 35,
      rpe: 8,
    });

    expect(emitIfMilestone).toHaveBeenCalledTimes(1);
    expect(emitIfMilestone).toHaveBeenCalledWith("mem-123", {
      type: "MISSION_APPROVED",
      title: "¡Misión completada! 🏆",
      subtitle: "Circuito Fuerza · 2m 5s · RPE 8/10 · +35 XP",
      icon: "🏆",
    });
  });

  it("2. Sin RPE, el subtítulo no incluye 'RPE'", async () => {
    vi.mocked(emitIfMilestone).mockResolvedValueOnce(undefined as never);

    await emitMissionCompletedPost({
      memberId: "mem-456",
      missionName: "Saltos Básicos",
      durationSeconds: 45,
      xpReward: 15,
      rpe: null,
    });

    expect(emitIfMilestone).toHaveBeenCalledWith("mem-456", {
      type: "MISSION_APPROVED",
      title: "¡Misión completada! 🏆",
      subtitle: "Saltos Básicos · 45s · +15 XP",
      icon: "🏆",
    });
  });

  it("3. Si emitIfMilestone falla o rechaza, no lanza excepción no controlada", async () => {
    vi.mocked(emitIfMilestone).mockRejectedValueOnce(new Error("Network DB timeout"));

    await expect(
      emitMissionCompletedPost({
        memberId: "mem-789",
        missionName: "Rutina Core",
        durationSeconds: 60,
        xpReward: 20,
      })
    ).resolves.not.toThrow();
  });
});
