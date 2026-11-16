/**
 * duplicate-name.test.ts — Pruebas unitarias para detección de nombre duplicado.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createCustomTemplateAction } from "../app/actions/template-actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    missionTemplate: {
      findFirst: vi.fn(),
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

describe("V2.12E Duplicate Name Detection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. createCustomTemplateAction retorna DUPLICATE_NAME si el nombre ya existe", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", tenantId: "tenant-1", role: "COACH" },
    } as unknown as Session);

    vi.mocked(prisma.missionTemplate.findFirst).mockResolvedValueOnce({
      id: "tpl-existing-123",
      name: "HIIT Intenso",
    } as unknown as Awaited<ReturnType<typeof prisma.missionTemplate.findFirst>>);

    const res = await createCustomTemplateAction({
      name: "HIIT Intenso",
      type: "DAILY",
      xpReward: 30,
      category: "TRAINING",
      exercises: [
        {
          customName: "Sentadillas",
          sets: 3,
          reps: 15,
          restSec: 30,
        },
      ],
    });

    expect(res.success).toBe(false);
    expect((res as { error?: string }).error).toBe("DUPLICATE_NAME");
    expect((res as { existingId?: string }).existingId).toBe("tpl-existing-123");
  });

  it("2. createCustomTemplateAction crea exitosamente si no hay duplicado", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", tenantId: "tenant-1", role: "COACH" },
    } as unknown as Session);

    vi.mocked(prisma.missionTemplate.findFirst).mockResolvedValueOnce(null);
    vi.mocked(prisma.missionTemplate.create).mockResolvedValueOnce({
      id: "tpl-new-456",
      name: "Nueva Rutina Única",
    } as unknown as Awaited<ReturnType<typeof prisma.missionTemplate.create>>);

    const res = await createCustomTemplateAction({
      name: "Nueva Rutina Única",
      type: "DAILY",
      xpReward: 25,
      category: "TECHNIQUE",
      exercises: [
        {
          customName: "Giros",
          sets: 2,
          reps: 10,
          restSec: 20,
        },
      ],
    });

    expect(res.success).toBe(true);
    expect((res as { templateId?: string }).templateId).toBe("tpl-new-456");
  });
});
