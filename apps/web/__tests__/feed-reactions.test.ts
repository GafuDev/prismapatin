import { describe, it, expect, vi, beforeEach } from "vitest";
import { toggleReactionAction } from "../app/actions/feed-actions";
import { prisma } from "@repo/db";
import * as rateLimitModule from "../lib/rate-limit";
import { sendPushToMember } from "../lib/push";

vi.mock("@repo/db", () => ({
  prisma: {
    member: { findFirst: vi.fn() },
    achievementPost: { findFirst: vi.fn() },
    reaction: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("next-auth", () => ({
  getServerSession: vi.fn().mockResolvedValue({
    user: { id: "user-1", role: "MEMBER", tenantId: "tenant-1" },
  }),
}));

vi.mock("@repo/auth", () => ({ authOptions: {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("../lib/push", () => ({
  sendPushToMember: vi.fn().mockResolvedValue({ sent: 1, failed: 0 }),
}));
vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

describe("A4 — Reacción única por miembro/post con toggle, reemplazo y notificación", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(rateLimitModule, "rateLimit").mockResolvedValue({
      success: true,
      limit: 30,
      remaining: 29,
      reset: Date.now() + 60000,
    });
    vi.mocked(prisma.member.findFirst).mockResolvedValue({
      id: "m-actor",
      firstName: "Sofía",
      lastName: "López",
    } as never);
    vi.mocked(prisma.achievementPost.findFirst).mockResolvedValue({
      id: "post-1",
      memberId: "m-author",
      title: "Primer giro",
    } as never);
  });

  it("crea reacción nueva y notifica al autor del post", async () => {
    vi.mocked(prisma.reaction.findUnique).mockResolvedValue(null);
    const res = await toggleReactionAction("post-1", "FIRE");

    expect(res.success).toBe(true);
    expect(res.data).toEqual({ toggled: true, action: "created", type: "FIRE" });
    expect(prisma.reaction.create).toHaveBeenCalledWith({
      data: { postId: "post-1", memberId: "m-actor", type: "FIRE" },
    });
    expect(sendPushToMember).toHaveBeenCalledWith(
      "m-author",
      expect.objectContaining({
        title: "Nueva reacción en tu logro",
        url: "/dashboard/feed",
      })
    );
  });

  it("no envía notificación si reacciona en su propio post", async () => {
    vi.mocked(prisma.achievementPost.findFirst).mockResolvedValue({
      id: "post-own",
      memberId: "m-actor",
      title: "Mi logro",
    } as never);
    vi.mocked(prisma.reaction.findUnique).mockResolvedValue(null);

    const res = await toggleReactionAction("post-own", "HEART");
    expect(res.success).toBe(true);
    expect(prisma.reaction.create).toHaveBeenCalled();
    expect(sendPushToMember).not.toHaveBeenCalled();
  });

  it("elimina la reacción si hace toggle con el mismo tipo", async () => {
    vi.mocked(prisma.reaction.findUnique).mockResolvedValue({
      id: "rx-1",
      type: "APPLAUSE",
    } as never);

    const res = await toggleReactionAction("post-1", "APPLAUSE");
    expect(res.success).toBe(true);
    expect(res.data).toEqual({ toggled: false, action: "removed", type: null });
    expect(prisma.reaction.delete).toHaveBeenCalledWith({ where: { id: "rx-1" } });
    expect(sendPushToMember).not.toHaveBeenCalled();
  });

  it("reemplaza el tipo si ya existía otra reacción sobre el mismo post", async () => {
    vi.mocked(prisma.reaction.findUnique).mockResolvedValue({
      id: "rx-1",
      type: "APPLAUSE",
    } as never);

    const res = await toggleReactionAction("post-1", "HEART");
    expect(res.success).toBe(true);
    expect(res.data).toEqual({ toggled: true, action: "replaced", type: "HEART" });
    expect(prisma.reaction.update).toHaveBeenCalledWith({
      where: { id: "rx-1" },
      data: { type: "HEART" },
    });
    expect(prisma.reaction.create).not.toHaveBeenCalled();
    expect(sendPushToMember).not.toHaveBeenCalled();
  });
});
