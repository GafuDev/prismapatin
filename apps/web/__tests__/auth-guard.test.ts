/**
 * auth-guard.test.ts
 *
 * Tests directos sobre handleAuth e isProtectedPath importados de lib/auth-guard.ts.
 * Reemplaza la antigua implementación que simulaba la lógica en lugar de probar
 * el módulo real.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { handleAuth, isProtectedPath } from "../lib/auth-guard";
import { getToken, type JWT } from "next-auth/jwt";

vi.mock("next-auth/jwt", () => ({
  getToken: vi.fn()
}));

function createRequest(path: string): NextRequest {
  return new NextRequest(new URL(`http://localhost:3000${path}`));
}

describe("auth-guard — handleAuth e isProtectedPath", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("isProtectedPath", () => {
    it("reconoce /dashboard como ruta protegida", () => {
      expect(isProtectedPath("/dashboard")).toBe(true);
      expect(isProtectedPath("/dashboard/missions")).toBe(true);
      expect(isProtectedPath("/dashboard/profile")).toBe(true);
    });

    it("reconoce /api/posts y /api/alerts como rutas protegidas", () => {
      expect(isProtectedPath("/api/posts")).toBe(true);
      expect(isProtectedPath("/api/posts/create")).toBe(true);
      expect(isProtectedPath("/api/alerts")).toBe(true);
    });

    it("reconoce /super-admin como ruta protegida", () => {
      expect(isProtectedPath("/super-admin")).toBe(true);
      expect(isProtectedPath("/super-admin/metrics")).toBe(true);
      expect(isProtectedPath("/super-admin/tenants/new")).toBe(true);
    });

    it("trata rutas públicas como no protegidas", () => {
      expect(isProtectedPath("/")).toBe(false);
      expect(isProtectedPath("/about")).toBe(false);
      expect(isProtectedPath("/join")).toBe(false);
      expect(isProtectedPath("/api/health")).toBe(false);
    });
  });

  describe("handleAuth — comportamiento de protección", () => {
    it("permite rutas públicas sin consultar token", async () => {
      const req = createRequest("/join");
      const res = await handleAuth(req);

      expect(res).toBeNull();
      expect(getToken).not.toHaveBeenCalled();
    });

    it("permite rutas de autenticación /api/auth/* sin consultar token", async () => {
      const req = createRequest("/api/auth/signin");
      const res = await handleAuth(req);

      expect(res).toBeNull();
      expect(getToken).not.toHaveBeenCalled();
    });

    it("permite /dashboard cuando el token tiene tenantId", async () => {
      const validToken: JWT = {
        sub: "user-1",
        tenantId: "tenant-patin-1"
      };
      vi.mocked(getToken).mockResolvedValueOnce(validToken);

      const req = createRequest("/dashboard");
      const res = await handleAuth(req);

      expect(res).toBeNull();
    });

    it("redirige al login cuando se accede a /dashboard sin token", async () => {
      vi.mocked(getToken).mockResolvedValueOnce(null);

      const req = createRequest("/dashboard/missions");
      const res = await handleAuth(req);

      expect(res).not.toBeNull();
      expect(res?.status).toBe(307);
      expect(res?.headers.get("location")).toBe("http://localhost:3000/auth/login");
    });

    it("retorna 401 Unauthorized cuando se accede a /api/posts o /api/alerts sin token", async () => {
      vi.mocked(getToken).mockResolvedValueOnce(null);

      const req = createRequest("/api/posts");
      const res = await handleAuth(req);

      expect(res).not.toBeNull();
      expect(res?.status).toBe(401);

      const body = await res?.json();
      expect(body).toEqual({ error: "Unauthorized" });

      vi.mocked(getToken).mockResolvedValueOnce(null);
      const alertRes = await handleAuth(createRequest("/api/alerts"));
      expect(alertRes?.status).toBe(401);
    });

    it("bloquea cuando el token existe pero no tiene tenantId", async () => {
      const tokenWithoutTenant: JWT = {
        sub: "user-sin-tenant"
      };
      vi.mocked(getToken).mockResolvedValueOnce(tokenWithoutTenant);

      const req = createRequest("/dashboard");
      const res = await handleAuth(req);

      expect(res).not.toBeNull();
      expect(res?.status).toBe(307);
    });

    it("redirige al login cuando se accede a /super-admin sin token", async () => {
      vi.mocked(getToken).mockResolvedValueOnce(null);

      const req = createRequest("/super-admin");
      const res = await handleAuth(req);

      expect(res).not.toBeNull();
      expect(res?.status).toBe(307);
      expect(res?.headers.get("location")).toBe("http://localhost:3000/auth/login");
    });

    it("redirige a /dashboard cuando un OWNER sin isSuperAdmin accede a /super-admin", async () => {
      vi.mocked(getToken).mockResolvedValueOnce({
        sub: "owner-1",
        tenantId: "tenant-1",
        role: "OWNER",
        isSuperAdmin: false
      } as JWT);

      const req = createRequest("/super-admin");
      const res = await handleAuth(req);

      expect(res).not.toBeNull();
      expect(res?.status).toBe(307);
      expect(res?.headers.get("location")).toBe("http://localhost:3000/dashboard");
    });

    it("permite acceso a /super-admin cuando el token tiene isSuperAdmin=true", async () => {
      vi.mocked(getToken).mockResolvedValueOnce({
        sub: "sa-1",
        tenantId: "prisma-platform",
        role: "OWNER",
        isSuperAdmin: true
      } as JWT);

      const req = createRequest("/super-admin/metrics");
      const res = await handleAuth(req);

      expect(res).toBeNull();
    });
  });
});
