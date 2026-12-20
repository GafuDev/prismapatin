/**
 * exercise-library.test.ts — Pruebas unitarias para Exercise Library (actions y schemas).
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getExercisesAction,
  createCustomExerciseAction,
  deleteCustomExerciseAction,
  getExerciseMissionUsageCountAction,
} from "@repo/exercise/actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    exercise: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    missionExercise: {
      count: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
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

describe("V2.12A Exercise Library", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. getExercisesAction retorna UNAUTHORIZED sin sesión", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce(null);

    const res = await getExercisesAction();
    expect(res.success).toBe(false);
    expect(res.error).toBe("UNAUTHORIZED");
    expect(res.data).toBeNull();
  });

  it("2. createCustomExerciseAction retorna FORBIDDEN si role es MEMBER", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-member", role: "MEMBER", tenantId: "t-1" },
    } as unknown as Session);

    const res = await createCustomExerciseAction({
      name: "Ejercicio Prohibido",
      category: "FUERZA",
      muscleGroup: "CORE",
      equipment: "NONE",
      defaultSets: 3,
      defaultReps: 10,
      defaultRestSec: 60,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("FORBIDDEN");
    expect(prisma.exercise.create).not.toHaveBeenCalled();
  });

  it("3. createCustomExerciseAction retorna BAD_REQUEST si schema falla (ambos reps y durationSec)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    const res = await createCustomExerciseAction({
      name: "Ejercicio Invalido",
      category: "FUERZA",
      muscleGroup: "LOWER_BODY",
      equipment: "NONE",
      defaultSets: 3,
      defaultReps: 12,
      defaultDurationSec: 30,
      defaultRestSec: 60,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("BAD_REQUEST");
    expect(prisma.exercise.create).not.toHaveBeenCalled();
  });

  it("4. AUD-006: deleteCustomExerciseAction hace soft-delete (isActive=false) y preserva customName en MissionExercise", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);
    vi.mocked(prisma.missionExercise.count).mockResolvedValueOnce(2);

    const usage = await getExerciseMissionUsageCountAction("ex-used");
    expect(usage).toEqual({ success: true, count: 2 });

    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);
    vi.mocked(prisma.exercise.findFirst).mockResolvedValueOnce({
      id: "ex-used",
      tenantId: "t-1",
      name: "Salto Axel",
      isActive: true,
    } as never);
    vi.mocked(prisma.missionExercise.updateMany).mockResolvedValueOnce({ count: 2 });
    vi.mocked(prisma.exercise.update).mockResolvedValueOnce({
      id: "ex-used",
      isActive: false,
    } as never);

    const delRes = await deleteCustomExerciseAction("ex-used");
    expect(delRes).toEqual({ success: true });
    expect(prisma.missionExercise.updateMany).toHaveBeenCalledWith({
      where: { exerciseId: "ex-used", customName: null },
      data: { customName: "Salto Axel" },
    });
    expect(prisma.exercise.update).toHaveBeenCalledWith({
      where: { id: "ex-used" },
      data: { isActive: false },
    });
  });
});
