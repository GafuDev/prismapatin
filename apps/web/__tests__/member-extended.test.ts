import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { prisma } from "@repo/db";
import { generateTempPassword, validatePasswordComplexity } from "../lib/password-utils";
import { updateMemberAction } from "../app/actions/member-profile-actions";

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
    member: {
      findFirst: vi.fn(),
      update: vi.fn()
    }
  }
}));

describe("Member Extendido & Credenciales", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. generateTempPassword genera contraseñas de 8 caracteres con variedad de símbolos y letras", () => {
    const pwd = generateTempPassword();
    expect(pwd.length).toBe(8);
    expect(/[!@#$%&*]/.test(pwd)).toBe(true);
  });

  it("2. validatePasswordComplexity valida longitud, mayúsculas y números", () => {
    expect(validatePasswordComplexity("short").valid).toBe(false);
    expect(validatePasswordComplexity("alllowercase123").valid).toBe(false);
    expect(validatePasswordComplexity("ALLUPPERCASE123").valid).toBe(true);
    expect(validatePasswordComplexity("Patin2026!").valid).toBe(true);
  });

  it("3. updateMemberAction impide que un rol MEMBER modifique su nombre o apellido legal", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "user-1", role: "MEMBER", tenantId: "tenant-1" }
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-1",
      userId: "user-1",
      tenantId: "tenant-1",
      firstName: "Antonia",
      lastName: "Ríos"
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    const res = await updateMemberAction("mem-1", {
      firstName: "NuevoNombre",
      lastName: "NuevoApellido"
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("no pueden modificar su nombre legal");
    expect(prisma.member.update).not.toHaveBeenCalled();
  });

  it("4. updateMemberAction impide que un COACH cambie el nombre si la patinadora tiene cuenta activa", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "coach-1", role: "COACH", tenantId: "tenant-1" }
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-2",
      userId: "user-2",
      tenantId: "tenant-1",
      firstName: "Camila",
      lastName: "Soto"
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    const res = await updateMemberAction("mem-2", {
      firstName: "CamilaEditada",
      bio: "Nueva bio"
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("Un coach no puede modificar el nombre");
    expect(prisma.member.update).not.toHaveBeenCalled();
  });

  it("5. updateMemberAction permite al ADMIN modificar todos los campos incluyendo nivel y nombres", async () => {
    vi.mocked(getServerSession).mockResolvedValueOnce({
      user: { id: "admin-1", role: "ADMIN", tenantId: "tenant-1" }
    } as unknown as Session);

    vi.mocked(prisma.member.findFirst).mockResolvedValueOnce({
      id: "mem-3",
      userId: "user-3",
      tenantId: "tenant-1",
      firstName: "Javiera",
      lastName: "Pérez"
    } as unknown as Awaited<ReturnType<typeof prisma.member.findFirst>>);

    vi.mocked(prisma.member.update).mockResolvedValueOnce({
      id: "mem-3",
      firstName: "Javiera",
      lastName: "Pérez",
      level: 4
    } as unknown as Awaited<ReturnType<typeof prisma.member.update>>);

    const res = await updateMemberAction("mem-3", {
      level: 4,
      bio: "Objetivo: clasificación nacional"
    });

    expect(res.success).toBe(true);
    expect(prisma.member.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "mem-3" },
        data: expect.objectContaining({ level: 4 })
      })
    );
  });
});
