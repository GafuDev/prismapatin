/**
 * settings-member.test.ts — Pruebas unitarias para Settings por rol y cuenta personal.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTabsForRole, ALL_TABS } from "../app/dashboard/settings/tabs";
import { updateMyAccountAction } from "../app/actions/account-actions";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("@repo/auth", () => ({
  authOptions: {},
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    member: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
  },
}));

describe("V2.9.4 Settings para MEMBER", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. getTabsForRole('MEMBER') retorna solo [account, security]", () => {
    const tabs = getTabsForRole("MEMBER");
    expect(tabs).toEqual([ALL_TABS.account, ALL_TABS.security]);
    expect(tabs).toHaveLength(2);
  });

  it("2. getTabsForRole('OWNER') retorna los tabs de staff", () => {
    const tabs = getTabsForRole("OWNER");
    expect(tabs).toEqual([
      ALL_TABS.account,
      ALL_TABS.profile,
      ALL_TABS.banners,
      ALL_TABS.groups,
      ALL_TABS.security,
      ALL_TABS.subscription,
    ]);
    expect(tabs).toHaveLength(6);
  });

  it("3. updateMyAccountAction bloquea si el member no pertenece al tenant", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-rogue", role: "MEMBER", tenantId: "t-other" },
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce(null);

    const res = await updateMyAccountAction({
      displayName: "Nuevo Apodo",
      bio: "Mi bio",
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("MEMBER_NOT_FOUND");
    expect(prisma.member.update).not.toHaveBeenCalled();
  });
});
