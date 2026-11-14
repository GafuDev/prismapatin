/**
 * super-admin-form.test.ts — Pruebas unitarias para formulario extendido de Super Admin.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { updateTenantBranding } from "../app/actions/super-admin-actions";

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
    tenant: {
      update: vi.fn(),
    },
  },
}));

describe("V2.8E.3 Super Admin Form Ampliado", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. updateTenantBranding rechaza formato hex inválido con BAD_REQUEST", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-super", role: "ADMIN", tenantId: "t-1", isSuperAdmin: true },
    } as unknown as Session);

    const res = await updateTenantBranding("t-1", {
      primaryColor: "#12345", // Inválido (5 caracteres)
      secondaryColor: "#A78BFA",
      accentColor: "#FBBF24",
    });

    expect(res).toEqual({
      success: false,
      error: "BAD_REQUEST",
      details: expect.any(Object),
    });
    expect(prisma.tenant.update).not.toHaveBeenCalled();
  });

  it("2. updateTenantBranding acepta campos opcionales del club y actualiza Prisma", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-super", role: "ADMIN", tenantId: "t-1", isSuperAdmin: true },
    } as unknown as Session);

    vi.mocked(prisma.tenant.update).mockResolvedValueOnce({
      id: "t-1",
      name: "Club Prisma",
    } as never);

    const payload = {
      primaryColor: "#F472B6",
      secondaryColor: "#A78BFA",
      accentColor: "#FBBF24",
      description: "Club de patinaje artístico y de carrera",
      city: "Santiago",
      country: "CL",
      website: "https://prismapatin.cl",
      instagramUrl: "https://instagram.com/prismapatin",
      phone: "+56912345678",
      contactEmail: "contacto@prismapatin.cl",
      foundedYear: 2021,
    };

    const res = await updateTenantBranding("t-1", payload);

    expect(res.success).toBe(true);
    expect(prisma.tenant.update).toHaveBeenCalledWith({
      where: { id: "t-1" },
      data: expect.objectContaining({
        description: "Club de patinaje artístico y de carrera",
        city: "Santiago",
        country: "CL",
        website: "https://prismapatin.cl",
        instagramUrl: "https://instagram.com/prismapatin",
        phone: "+56912345678",
        contactEmail: "contacto@prismapatin.cl",
        foundedYear: 2021,
      }),
    });
  });
});
