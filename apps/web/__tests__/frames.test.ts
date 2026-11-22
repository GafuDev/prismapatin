/**
 * frames.test.ts — Pruebas del sistema de Avatar Frames (SPRINT v2.2)
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getFrameStyle } from "../lib/frames";
import { unlockEligibleFrames } from "../services/gamification/frame-service";
import { prisma } from "@repo/db";

vi.mock("@repo/db", () => ({
  prisma: {
    frame: {
      findMany: vi.fn(),
    },
    memberFrame: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    memberBadge: {
      findMany: vi.fn(),
    },
    member: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe("Avatar Frames Suite (SPRINT v2.2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. getFrameStyle('bronze') retorna wrapperClass con gradiente amber", () => {
    const style = getFrameStyle("bronze");
    expect(style.key).toBe("bronze");
    expect(style.wrapperClass).toContain("from-amber-700");
    expect(style.wrapperClass).toContain("to-amber-200");
    expect(style.innerClass).toContain("rounded-full");
  });

  it("2. getFrameStyle(null) retorna estilo none con clases vacias", () => {
    const styleNull = getFrameStyle(null);
    expect(styleNull.key).toBe("none");
    expect(styleNull.wrapperClass).toBe("");
    expect(styleNull.innerClass).toBe("");
    expect(styleNull.animated).toBe(false);

    const styleUndefined = getFrameStyle(undefined);
    expect(styleUndefined.key).toBe("none");
  });

  it("3. unlockEligibleFrames crea MemberFrame para nivel 5", async () => {
    const mockFrames = [
      {
        id: "frame-default",
        name: "Sin Marco",
        isDefault: true,
        unlockLevel: null,
        unlockBadge: null,
        order: 0,
      },
      {
        id: "frame-bronze",
        name: "Marco Bronce",
        isDefault: false,
        unlockLevel: 5,
        unlockBadge: null,
        order: 1,
      },
      {
        id: "frame-silver",
        name: "Marco Plata",
        isDefault: false,
        unlockLevel: 10,
        unlockBadge: null,
        order: 2,
      },
    ];

    vi.mocked(prisma.frame.findMany).mockResolvedValueOnce(mockFrames as never);
    vi.mocked(prisma.memberFrame.findMany).mockResolvedValueOnce([] as never);
    vi.mocked(prisma.memberBadge.findMany).mockResolvedValueOnce([] as never);
    vi.mocked(prisma.memberFrame.create).mockResolvedValue({} as never);
    vi.mocked(prisma.member.findUnique).mockResolvedValue({
      equippedFrameId: null,
      frames: [
        {
          memberId: "m1",
          frameId: "frame-bronze",
          frame: mockFrames[1],
        },
      ],
    } as never);
    vi.mocked(prisma.member.update).mockResolvedValue({} as never);

    const unlocked = await unlockEligibleFrames("m1", 5, []);

    expect(unlocked).toContain("Marco Bronce");
    expect(unlocked).not.toContain("Marco Plata");
    expect(prisma.memberFrame.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          memberId: "m1",
          frameId: "frame-bronze",
        }),
      })
    );
  });

  it("4. unlockEligibleFrames no duplica frames ya existentes", async () => {
    const mockFrames = [
      {
        id: "frame-default",
        name: "Sin Marco",
        isDefault: true,
        unlockLevel: null,
        unlockBadge: null,
        order: 0,
      },
      {
        id: "frame-bronze",
        name: "Marco Bronce",
        isDefault: false,
        unlockLevel: 5,
        unlockBadge: null,
        order: 1,
      },
    ];

    vi.mocked(prisma.frame.findMany).mockResolvedValueOnce(mockFrames as never);
    vi.mocked(prisma.memberFrame.findMany).mockResolvedValueOnce([
      { frameId: "frame-default" },
      { frameId: "frame-bronze" },
    ] as never);
    vi.mocked(prisma.memberBadge.findMany).mockResolvedValueOnce([] as never);

    const unlocked = await unlockEligibleFrames("m1", 5, []);

    expect(unlocked).toHaveLength(0);
    expect(prisma.memberFrame.create).not.toHaveBeenCalled();
  });
});
