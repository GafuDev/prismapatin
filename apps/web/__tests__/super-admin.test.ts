/**
 * super-admin.test.ts — Pruebas unitarias para gestión de Super Admin y Multi-Tenant.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { updateTenantBranding, createTenantWithOwner } from "../app/actions/super-admin-actions";
import { isSuperAdmin } from "../lib/permissions";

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
      create: vi.fn(),
    },
  },
}));

describe("Super Admin & Multi-Tenant Branding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. updateTenantBranding rechaza a usuarios sin rol isSuperAdmin", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1", isSuperAdmin: false },
    } as unknown as Session);

    const res = await updateTenantBranding("t-1", {
      primaryColor: "#F472B6",
      secondaryColor: "#A78BFA",
      accentColor: "#FBBF24",
    });

    expect(res).toEqual({ success: false, error: "FORBIDDEN" });
    expect(prisma.tenant.update).not.toHaveBeenCalled();
  });

  it("2. updateTenantBranding valida estrictamente el formato de colores hexadecimales", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN", tenantId: "t-1", isSuperAdmin: true },
    } as unknown as Session);

    const resInvalid = await updateTenantBranding("t-1", {
      primaryColor: "pink-color", // no es hex válido
      secondaryColor: "#A78BFA",
      accentColor: "#FBBF24",
    });

    expect(resInvalid.success).toBe(false);
    expect(resInvalid.error).toBe("BAD_REQUEST");
    expect(prisma.tenant.update).not.toHaveBeenCalled();

    // Caso exitoso con colores válidos
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN", tenantId: "t-1", isSuperAdmin: true },
    } as unknown as Session);

    vi.mocked(prisma.tenant.update).mockResolvedValueOnce(
      {} as unknown as Awaited<ReturnType<typeof prisma.tenant.update>>
    );

    const resValid = await updateTenantBranding("t-1", {
      primaryColor: "#0EA5E9",
      secondaryColor: "#6366F1",
      accentColor: "#F59E0B",
    });

    expect(resValid).toEqual({ success: true });
    expect(prisma.tenant.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "t-1" },
        data: expect.objectContaining({
          primaryColor: "#0EA5E9",
          secondaryColor: "#6366F1",
          accentColor: "#F59E0B",
        }),
      })
    );
  });

  it("3. createTenantWithOwner crea el tenant y el usuario OWNER inicial en una transacción", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-super", isSuperAdmin: true },
    } as unknown as Session);

    vi.mocked(prisma.tenant.create).mockResolvedValueOnce({
      id: "new-tenant-123",
      name: "Club Andes",
      slug: "club-andes",
    } as unknown as Awaited<ReturnType<typeof prisma.tenant.create>>);

    const res = await createTenantWithOwner({
      name: "Club Andes",
      slug: "club-andes",
      adminEmail: "owner@andes.cl",
      adminPassword: "Password123!",
    });

    expect(res).toEqual({ success: true, data: { tenantId: "new-tenant-123" } });
    expect(prisma.tenant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "Club Andes",
          slug: "club-andes",
          users: {
            create: expect.objectContaining({
              email: "owner@andes.cl",
              role: "OWNER",
            }),
          },
        }),
      })
    );
  });

  it("4. isSuperAdmin retorna true únicamente cuando el usuario tiene la bandera activa", () => {
    expect(isSuperAdmin({ user: { isSuperAdmin: true } } as unknown as Session)).toBe(true);
    expect(isSuperAdmin({ user: { isSuperAdmin: false } } as unknown as Session)).toBe(false);
    expect(isSuperAdmin({ user: {} } as unknown as Session)).toBe(false);
    expect(isSuperAdmin(null)).toBe(false);
    expect(isSuperAdmin(undefined)).toBe(false);
  });
});
