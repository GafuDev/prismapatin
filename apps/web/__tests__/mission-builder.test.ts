/**
 * mission-builder.test.ts — Pruebas unitarias para Mission Builder y sus Server Actions.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  addExerciseToMissionAction,
  createMissionFromTemplateAction,
  reorderMissionExercisesAction,
} from "../app/actions/mission-manage-actions";
import { runWithRollback } from "../components/missions/MissionBuilder";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    mission: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    missionExercise: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    exercise: {
      findMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("V2.12B Mission + Exercises + Coach Builder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. addExerciseToMissionAction bloquea si role === 'MEMBER'", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" },
    } as unknown as Session);

    const res = await addExerciseToMissionAction({
      missionId: "m-1",
      exerciseId: "ex-1",
      sets: 3,
      reps: 10,
      restSec: 60,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("FORBIDDEN");
  });

  it("2. addExerciseToMissionAction valida schema (reps + durationSec ambos seteados -> error)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    const res = await addExerciseToMissionAction({
      missionId: "m-1",
      exerciseId: "ex-1",
      sets: 3,
      reps: 10,
      durationSec: 30,
      restSec: 60,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("BAD_REQUEST");
  });

  it("3. createMissionFromTemplateAction retorna MISSING_EXERCISES si falta algún ejercicio del template", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    // Template hiit-basico requiere 4 ejercicios, retornamos solo 1
    vi.mocked(prisma.exercise.findMany).mockResolvedValueOnce([
      { id: "ex-1", name: "Jumping Jacks" },
    ] as unknown as Awaited<ReturnType<typeof prisma.exercise.findMany>>);

    const res = await createMissionFromTemplateAction("hiit-basico");

    expect(res.success).toBe(false);
    expect(res.error).toContain("MISSING_EXERCISES");
  });

  it("4. reorderMissionExercisesAction actualiza order correctamente en transacción", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.mission.findFirst).mockResolvedValueOnce({
      id: "m-1",
    } as unknown as Awaited<ReturnType<typeof prisma.mission.findFirst>>);
    vi.mocked(prisma.$transaction).mockResolvedValueOnce(
      [] as unknown as Awaited<ReturnType<typeof prisma.$transaction>>
    );

    const res = await reorderMissionExercisesAction("m-1", ["me-2", "me-1"]);

    expect(res.success).toBe(true);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it("5. AUD-010: runWithRollback revierte la UI al valor previo y notifica error si el action falla", async () => {
    let state = [{ id: "me-1", sets: 3 }];
    const errors: string[] = [];

    const ok = await runWithRollback(
      state,
      [{ id: "me-1", sets: 5 }],
      (next) => {
        state = next;
      },
      async () => ({ success: false, error: "INTERNAL_ERROR" }),
      (msg) => errors.push(msg),
      "No se pudo actualizar las series"
    );

    expect(ok).toBe(false);
    expect(state).toEqual([{ id: "me-1", sets: 3 }]);
    expect(errors).toEqual(["No se pudo actualizar las series"]);
  });
});
