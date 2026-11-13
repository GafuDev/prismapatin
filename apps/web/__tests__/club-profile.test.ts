import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { updateClubProfileAction } from "../app/actions/club-actions";

vi.mock("next-auth", () => ({
  getServerSession: vi.fn()
}));

vi.mock("@repo/auth", () => ({
  authOptions: {}
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn()
}));

vi.mock("@repo/db", () => ({
  prisma: {
    tenant: {
      update: vi.fn()
    }
  }
}));

describe("Perfil del Club (OWNER)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. updateClubProfileAction rechaza a usuarios con rol COACH o MEMBER", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-coach", role: "COACH", tenantId: "t-1" }
    } as unknown as Session);

    const res = await updateClubProfileAction({ city: "Santiago" });
    expect(res.success).toBe(false);
    expect(res.error).toBe("UNAUTHORIZED");
    expect(prisma.tenant.update).not.toHaveBeenCalled();
  });

  it("2. updateClubProfileAction permite al OWNER actualizar datos institucionales", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-club" }
    } as unknown as Session);

    vi.mocked(prisma.tenant.update).mockResolvedValueOnce({
      id: "t-club",
      name: "Viña Patina",
      slug: "vina-patina",
      city: "Viña del Mar",
      country: "Chile",
      foundedYear: 2018
    } as unknown as Awaited<ReturnType<typeof prisma.tenant.update>>);

    const res = await updateClubProfileAction({
      city: "Viña del Mar",
      country: "Chile",
      foundedYear: 2018,
      contactEmail: "contacto@vinapatina.cl"
    });

    expect(res.success).toBe(true);
    expect(prisma.tenant.update).toHaveBeenCalledWith({
      where: { id: "t-club" },
      data: expect.objectContaining({
        city: "Viña del Mar",
        country: "Chile",
        foundedYear: 2018,
        contactEmail: "contacto@vinapatina.cl"
      })
    });
  });

  it("3. updateClubProfileAction no acepta ni actualiza name ni slug", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "u-owner", role: "OWNER", tenantId: "t-club" }
    } as unknown as Session);

    vi.mocked(prisma.tenant.update).mockResolvedValueOnce({
      id: "t-club",
      name: "Club Original",
      slug: "club-original"
    } as unknown as Awaited<ReturnType<typeof prisma.tenant.update>>);

    const payload = {
      name: "NombreHackeado",
      slug: "slug-hackeado",
      description: "Nueva descripcion"
    } as unknown as Parameters<typeof updateClubProfileAction>[0];

    const res = await updateClubProfileAction(payload);
    expect(res.success).toBe(true);
    expect(prisma.tenant.update).toHaveBeenCalledWith({
      where: { id: "t-club" },
      data: expect.not.objectContaining({
        name: "NombreHackeado",
        slug: "slug-hackeado"
      })
    });
  });
});
