import { describe, it, expect, vi, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import { deleteMember } from "../app/actions/member-actions";
import { findAuthorizedUser } from "../../../packages/auth/src/config";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@repo/db", () => ({
  prisma: {
    tenant: {
      findUnique: vi.fn(),
    },
    user: {
      findFirst: vi.fn(),
    },
    member: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

describe("AUD-021 — Eliminación de deportista y bloqueo de login sin ficha Member", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deleteMember registra error en logger cuando falla y no lo traga en silencio", async () => {
    const errorSpy = vi.spyOn(logger, "error");
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN", tenantId: "t-1" },
    } as unknown as Session);
    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({ id: "m-1" } as never);
    vi.mocked(prisma.member.delete).mockRejectedValueOnce(new Error("DB constraint failure"));

    const res = await deleteMember("m-1");
    expect(res.success).toBe(false);
    expect(res.error).toBe("INTERNAL_SERVER_ERROR");
    expect(errorSpy).toHaveBeenCalledWith(
      "[deleteMember] Error al eliminar deportista",
      expect.any(Error),
      { memberId: "m-1" }
    );
    errorSpy.mockRestore();
  });

  it("tras eliminar la ficha Member, el email con rol MEMBER ya no puede iniciar sesión (pero OWNER sí)", async () => {
    const passwordHash = await bcrypt.hash("Secret123!", 4);
    vi.mocked(prisma.tenant.findUnique).mockResolvedValue({
      id: "t-1",
      slug: "prisma",
    } as never);

    // Usuario MEMBER sin ficha Member asociada (eliminada)
    vi.mocked(prisma.user.findFirst).mockResolvedValueOnce({
      id: "u-member-1",
      email: "patinadora@prisma.cl",
      name: "Patinadora",
      passwordHash,
      role: "MEMBER",
      tenantId: "t-1",
      isSuperAdmin: false,
    } as never);
    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce(null);

    const blocked = await findAuthorizedUser({
      email: "patinadora@prisma.cl",
      password: "Secret123!",
      tenantSlug: "prisma",
    });
    expect(blocked).toBeNull();

    // Usuario OWNER sin ficha Member sigue pudiendo iniciar sesión
    vi.mocked(prisma.user.findFirst).mockResolvedValueOnce({
      id: "u-owner-1",
      email: "owner@prisma.cl",
      name: "Owner",
      passwordHash,
      role: "OWNER",
      tenantId: "t-1",
      isSuperAdmin: false,
    } as never);
    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce(null);

    const allowed = await findAuthorizedUser({
      email: "owner@prisma.cl",
      password: "Secret123!",
      tenantSlug: "prisma",
    });
    expect(allowed).not.toBeNull();
    expect(allowed?.role).toBe("OWNER");
  });
});
