/**
 * tenant-isolation.test.ts
 *
 * Tests de aislamiento multi-tenant para las Server Actions de gamificacion.
 *
 * ESTRATEGIA: Se mockea Prisma para simular respuestas controladas y validar
 * que las acciones retornan FORBIDDEN cuando el memberId / badgeId / titleId
 * no pertenece al tenant de la sesion.
 *
 * NO ejecutan I/O real. Son tests de logica de control de acceso.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── 1. Declarar variables hoisted antes de cualquier vi.mock ────────────────
const { prismaMock } = vi.hoisted(() => {
  return {
    prismaMock: {
      member: { findFirst: vi.fn() },
      badge: { findFirst: vi.fn() },
      title: { findFirst: vi.fn() },
      memberBadge: {
        findMany: vi.fn(),
        upsert: vi.fn()
      },
      memberTitle: {
        findMany: vi.fn(),
        updateMany: vi.fn(),
        update: vi.fn()
      },
      memberFrame: { findMany: vi.fn() }
    }
  };
});

// ─── 2. Mock de next-auth ────────────────────────────────────────────────────
vi.mock("next-auth", () => ({
  getServerSession: vi.fn()
}));
vi.mock("@repo/auth", () => ({ authOptions: {} }));

// ─── 3. Mock de @repo/logger ─────────────────────────────────────────────────
vi.mock("@repo/logger", () => ({
  logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
  withActionLogging: (_name: string, fn: (...args: unknown[]) => unknown) => fn,
}));

// ─── 4. Mock de next/cache ───────────────────────────────────────────────────
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

// ─── 5. Mock de Prisma (@repo/db) ────────────────────────────────────────────
vi.mock("@repo/db", () => ({
  prisma: prismaMock
}));

// ─── 6. Mock de servicios de gamificacion (evitar cadena completa) ───────────
vi.mock("../../services/gamification/badge-engine", () => ({
  evaluateAndAwardBadges: vi.fn().mockResolvedValue({ awarded: [], totalXp: 0, completedSkills: 0 })
}));
vi.mock("../../services/gamification/title-engine", () => ({
  evaluateAndAwardTitles: vi.fn().mockResolvedValue({ unlocked: [], activeTitle: null, totalXp: 0 })
}));
vi.mock("../../services/gamification/streak-service", () => ({
  evaluateAndAwardStreak: vi.fn().mockResolvedValue({ currentDays: 0, rewarded: [] })
}));

// ─── 7. Imports de los modulos bajo prueba ───────────────────────────────────
import { getServerSession } from "next-auth";
import {
  getMemberAchievements,
  awardBadge,
  setActiveTitle
} from "../app/actions/gamification-actions";

// Sesion del tenant A
const SESSION_TENANT_A = {
  user: {
    id: "user-a",
    tenantId: "tenant-a",
    role: "ADMIN",
    name: "Admin A"
  }
};

beforeEach(() => {
  vi.clearAllMocks();
  // Por defecto, la sesion es del tenant A
  (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValue(SESSION_TENANT_A);
});

// ─────────────────────────────────────────────────────────────────────────────
describe("getMemberAchievements — aislamiento de tenant", () => {
  it("retorna FORBIDDEN si memberId no pertenece al tenant de la sesion", async () => {
    // El miembro existe pero es del tenant B
    prismaMock.member.findFirst.mockResolvedValue(null); // no encontrado en tenant A

    const result = await getMemberAchievements("member-de-tenant-b");

    expect(result.success).toBe(false);
    expect(result.error).toBe("FORBIDDEN");
    // No debe haber llamado a memberBadge.findMany
    expect(prismaMock.memberBadge.findMany).not.toHaveBeenCalled();
  });

  it("retorna datos cuando memberId pertenece al tenant de la sesion", async () => {
    prismaMock.member.findFirst.mockResolvedValue({ id: "member-a" });
    prismaMock.memberBadge.findMany.mockResolvedValue([]);
    prismaMock.memberTitle.findMany.mockResolvedValue([]);
    prismaMock.memberFrame.findMany.mockResolvedValue([]);

    const result = await getMemberAchievements("member-a");

    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
  });

  it("retorna UNAUTHORIZED si no hay sesion", async () => {
    (getServerSession as ReturnType<typeof vi.fn>).mockResolvedValue(null);

    const result = await getMemberAchievements("member-a");

    expect(result.success).toBe(false);
    expect(result.error).toBe("UNAUTHORIZED");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("awardBadge — aislamiento de tenant", () => {
  it("retorna FORBIDDEN si badgeId no pertenece al tenant de la sesion", async () => {
    prismaMock.badge.findFirst.mockResolvedValue(null); // badge del tenant B
    prismaMock.member.findFirst.mockResolvedValue({ id: "member-a" });

    const result = await awardBadge("member-a", "badge-de-tenant-b");

    expect(result.success).toBe(false);
    expect(result.error).toBe("FORBIDDEN");
    expect(prismaMock.memberBadge.upsert).not.toHaveBeenCalled();
  });

  it("retorna FORBIDDEN si memberId no pertenece al tenant de la sesion", async () => {
    prismaMock.badge.findFirst.mockResolvedValue({ id: "badge-a" });
    prismaMock.member.findFirst.mockResolvedValue(null); // miembro del tenant B

    const result = await awardBadge("member-de-tenant-b", "badge-a");

    expect(result.success).toBe(false);
    expect(result.error).toBe("FORBIDDEN");
    expect(prismaMock.memberBadge.upsert).not.toHaveBeenCalled();
  });

  it("ejecuta upsert solo cuando badge y miembro son del mismo tenant", async () => {
    prismaMock.badge.findFirst.mockResolvedValue({ id: "badge-a" });
    prismaMock.member.findFirst.mockResolvedValue({ id: "member-a" });
    prismaMock.memberBadge.upsert.mockResolvedValue({});

    const result = await awardBadge("member-a", "badge-a");

    expect(result.success).toBe(true);
    expect(prismaMock.memberBadge.upsert).toHaveBeenCalledOnce();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe("setActiveTitle — aislamiento de tenant", () => {
  it("retorna FORBIDDEN si titleId no pertenece al tenant de la sesion", async () => {
    prismaMock.title.findFirst.mockResolvedValue(null); // titulo del tenant B
    prismaMock.member.findFirst.mockResolvedValue({ id: "member-a" });

    const result = await setActiveTitle("member-a", "title-de-tenant-b", true);

    expect(result.success).toBe(false);
    expect(result.error).toBe("FORBIDDEN");
    expect(prismaMock.memberTitle.updateMany).not.toHaveBeenCalled();
  });

  it("ejecuta update cuando title y miembro son del mismo tenant", async () => {
    prismaMock.title.findFirst.mockResolvedValue({ id: "title-a" });
    prismaMock.member.findFirst.mockResolvedValue({ id: "member-a" });
    prismaMock.memberTitle.updateMany.mockResolvedValue({});
    prismaMock.memberTitle.update.mockResolvedValue({});

    const result = await setActiveTitle("member-a", "title-a", true);

    expect(result.success).toBe(true);
    expect(prismaMock.memberTitle.updateMany).toHaveBeenCalledOnce();
    expect(prismaMock.memberTitle.update).toHaveBeenCalledOnce();
  });
});