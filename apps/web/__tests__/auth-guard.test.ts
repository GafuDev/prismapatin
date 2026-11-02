/**
 * auth-guard.test.ts
 *
 * Tests de la logica de autenticacion/proteccion de rutas del middleware.
 * Se extrae la logica pura en una funcion simulada para evitar importar
 * el runtime de Edge directamente (no soportado en Vitest/Node).
 */
import { describe, it, expect } from "vitest";

// ─── Logica pura extraida del middleware.ts (sin imports de next/server) ─────

type AuthGuardResult =
  | null                          // pass-through
  | { status: 401 }               // API unauthorized
  | { redirect: string };         // page redirect

function simulateAuthGuard(pathname: string, hasToken: boolean): AuthGuardResult {
  // Rutas de auth: siempre pasan
  if (pathname.startsWith("/api/auth")) return null;

  // Rutas publicas: no protegidas
  const isProtected =
    pathname.startsWith("/dashboard") || pathname.startsWith("/api/posts");
  if (!isProtected) return null;

  // Autenticado: pasa
  if (hasToken) return null;

  // Sin token en API → 401
  if (pathname.startsWith("/api")) return { status: 401 };

  // Sin token en pagina → redirect
  return { redirect: "/" };
}

// ─────────────────────────────────────────────────────────────────────────────
describe("simulateAuthGuard — proteccion de rutas", () => {
  it("permite rutas publicas sin token", () => {
    expect(simulateAuthGuard("/about", false)).toBeNull();
  });

  it("permite /dashboard con token valido", () => {
    expect(simulateAuthGuard("/dashboard/missions", true)).toBeNull();
  });

  it("redirige /dashboard sin token", () => {
    expect(simulateAuthGuard("/dashboard/missions", false)).toEqual({
      redirect: "/"
    });
  });

  it("retorna 401 en /api/posts sin token", () => {
    expect(simulateAuthGuard("/api/posts", false)).toEqual({ status: 401 });
  });

  it("permite /api/auth/* sin token (ruta de auth excluida)", () => {
    expect(simulateAuthGuard("/api/auth/signin", false)).toBeNull();
  });

  it("permite /dashboard/ranking con token", () => {
    expect(simulateAuthGuard("/dashboard/ranking", true)).toBeNull();
  });

  it("permite / (home) sin token", () => {
    expect(simulateAuthGuard("/", false)).toBeNull();
  });

  it("permite /join sin token (pagina publica)", () => {
    expect(simulateAuthGuard("/join", false)).toBeNull();
  });
});

