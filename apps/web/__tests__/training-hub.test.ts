/**
 * training-hub.test.ts — Pruebas unitarias para Training Hub, CRUD de ejercicios y plantillas.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  updateCustomExerciseAction,
  deleteCustomExerciseAction,
} from "@repo/exercise/actions";
import {
  createCustomTemplateAction,
  applyCustomTemplateAction,
} from "../app/actions/template-actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    exercise: {
      findFirst: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    missionTemplate: {
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    mission: {
      create: vi.fn(),
    },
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

describe("V2.12B.5a Training Hub + CRUD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. updateCustomExerciseAction bloquea ejercicios globales (tenantId null)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.exercise.findFirst).mockResolvedValueOnce(null);

    const res = await updateCustomExerciseAction("ex-global", {
      name: "Ejercicio Global Editado",
      category: "FUERZA",
      muscleGroup: "CORE",
      equipment: "NONE",
      defaultSets: 3,
      defaultReps: 15,
      defaultRestSec: 60,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("NOT_FOUND");
    expect(prisma.exercise.update).not.toHaveBeenCalled();
  });

  it("2. deleteCustomExerciseAction bloquea ejercicios globales", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.exercise.findFirst).mockResolvedValueOnce(null);

    const res = await deleteCustomExerciseAction("ex-global");

    expect(res.success).toBe(false);
    expect(res.error).toBe("NOT_FOUND");
    expect(prisma.exercise.delete).not.toHaveBeenCalled();
  });

  it("3. createCustomTemplateAction valida schema (nombre corto y sin ejercicios)", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    const res = await createCustomTemplateAction({
      name: "AB",
      type: "DAILY",
      xpReward: 20,
      exercises: [],
    });

    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("BAD_REQUEST");
    expect(prisma.missionTemplate.create).not.toHaveBeenCalled();
  });

  it("4. applyCustomTemplateAction crea Mission con sus MissionExercise correctos", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" },
    } as unknown as Session);

    vi.mocked(prisma.missionTemplate.findFirst).mockResolvedValueOnce({
      id: "tpl-1",
      tenantId: "t-1",
      name: "Circuito Búlgaro",
      description: "Entrenamiento de piernas",
      type: "DAILY",
      xpReward: 35,
      durationMinutes: 20,
      icon: "🦵",
      exercises: [
        {
          exerciseId: "ex-1",
          sets: 3,
          reps: 12,
          restSec: 45,
          notes: "Enfoque en técnica",
        },
      ],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as unknown as Awaited<ReturnType<typeof prisma.missionTemplate.findFirst>>);

    vi.mocked(prisma.mission.create).mockResolvedValueOnce({
      id: "m-created-1",
      name: "Circuito Búlgaro",
      tenantId: "t-1",
    } as unknown as Awaited<ReturnType<typeof prisma.mission.create>>);

    const res = await applyCustomTemplateAction("tpl-1");

    expect(res.success).toBe(true);
    expect(res.missionId).toBe("m-created-1");
    expect(prisma.mission.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        tenantId: "t-1",
        name: "Circuito Búlgaro",
        type: "DAILY",
        xpReward: 35,
        durationMinutes: 20,
        exercises: {
          create: [
            expect.objectContaining({
              exerciseId: "ex-1",
              sets: 3,
              reps: 12,
              restSec: 45,
              order: 0,
            }),
          ],
        },
      }),
    });
  });
});
