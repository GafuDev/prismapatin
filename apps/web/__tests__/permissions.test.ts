/**
 * permissions.test.ts — Pruebas unitarias para la matriz RBAC y helpers de navegación.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { redirect } from "next/navigation";
import { can, requireRole, getAllowedNavItems } from "../lib/permissions";
import type { Session } from "next-auth";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

describe("RBAC Permissions — Matriz y funciones de autorización", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. can(role, permission) responde correctamente según la matriz de roles", () => {
    // MEMBER
    expect(can("MEMBER", "viewProfile")).toBe(true);
    expect(can("MEMBER", "reactFeed")).toBe(true);
    expect(can("MEMBER", "viewMembers")).toBe(false);
    expect(can("MEMBER", "createMember")).toBe(false);
    expect(can("MEMBER", "deleteMember")).toBe(false);
    expect(can("MEMBER", "manageSettings")).toBe(false);

    // COACH
    expect(can("COACH", "viewDashboardSummary")).toBe(true);
    expect(can("COACH", "viewMembers")).toBe(true);
    expect(can("COACH", "createMember")).toBe(true);
    expect(can("COACH", "awardPoints")).toBe(true);
    expect(can("COACH", "deleteMember")).toBe(false);
    expect(can("COACH", "manageSettings")).toBe(false);

    // ADMIN / OWNER
    expect(can("ADMIN", "deleteMember")).toBe(true);
    expect(can("ADMIN", "manageSettings")).toBe(true);
    expect(can("OWNER", "deleteMember")).toBe(true);
    expect(can("OWNER", "manageSettings")).toBe(true);

    // Rol nulo o indefinido
    expect(can(null, "viewProfile")).toBe(false);
    expect(can(undefined, "viewProfile")).toBe(false);
  });

  it("2. requireRole permite el acceso cuando el rol está autorizado", () => {
    const mockSession = {
      user: { role: "ADMIN", id: "u-1", name: "Admin" },
    } as unknown as Session;

    requireRole(mockSession, ["ADMIN", "OWNER"]);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("3. requireRole redirige si el rol no está en la lista de permitidos", () => {
    const memberSession = {
      user: { role: "MEMBER", id: "u-2", name: "Patinadora" },
    } as unknown as Session;

    requireRole(memberSession, ["ADMIN", "OWNER"]);
    expect(redirect).toHaveBeenCalledWith("/dashboard/profile");

    const coachSession = {
      user: { role: "COACH", id: "u-3", name: "Entrenador" },
    } as unknown as Session;

    requireRole(coachSession, ["ADMIN", "OWNER"], "/dashboard/seasons");
    expect(redirect).toHaveBeenCalledWith("/dashboard/seasons");
  });

  it("4. requireRole redirige a /auth/login si la sesión o el usuario son nulos", () => {
    requireRole(null, ["MEMBER", "ADMIN"]);
    expect(redirect).toHaveBeenCalledWith("/auth/login");

    const emptySession = {} as Session;
    requireRole(emptySession, ["MEMBER"]);
    expect(redirect).toHaveBeenCalledWith("/auth/login");
  });

  it("5. getAllowedNavItems filtra los ítems de navegación según el rol del usuario", () => {
    const memberItems = getAllowedNavItems("MEMBER");
    const memberHrefs = memberItems.map((item) => item.href);

    expect(memberHrefs).toContain("/dashboard/profile");
    expect(memberHrefs).toContain("/dashboard/missions");
    expect(memberHrefs).toContain("/dashboard/ranking");
    expect(memberHrefs).toContain("/dashboard/feed");
    expect(memberHrefs).not.toContain("/dashboard");
    expect(memberHrefs).not.toContain("/dashboard/members");
    expect(memberHrefs).not.toContain("/dashboard/settings");

    const coachItems = getAllowedNavItems("COACH");
    const coachHrefs = coachItems.map((item) => item.href);
    expect(coachHrefs).toContain("/dashboard");
    expect(coachHrefs).toContain("/dashboard/members");
    expect(coachHrefs).not.toContain("/dashboard/settings");

    const adminItems = getAllowedNavItems("ADMIN");
    const adminHrefs = adminItems.map((item) => item.href);
    expect(adminHrefs).toContain("/dashboard/settings");
    expect(adminHrefs).toContain("/dashboard/blog");

    expect(getAllowedNavItems(null)).toEqual([]);
  });
});
