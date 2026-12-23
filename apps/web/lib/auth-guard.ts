/**
 * lib/auth-guard.ts
 *
 * Lógica pura de autenticación extraída del middleware.
 * Separar aquí el guard permite:
 *   1. Importarlo en tests de Vitest sin activar el runtime de Edge.
 *   2. Reutilizarlo en middleware sin duplicar lógica.
 *
 * SEGURIDAD: Las rutas /api/auth quedan siempre excluidas del guard
 * para que el flujo de login de NextAuth no entre en bucle de redirección.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Rutas que el middleware debe proteger.
 * El resto de paths son públicos por defecto.
 */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/super-admin",
  "/api/posts",
  "/api/alerts",
  "/uploads",
] as const;

const PUBLIC_CLUB_LOGO_REGEX =
  /^\/uploads\/avatars\/[a-zA-Z0-9_-]+\/logo-club(?:-[a-zA-Z0-9_-]+)?\.webp$/i;
const PUBLIC_POST_COVER_REGEX =
  /^\/uploads\/posts\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.webp$/i;

export function isPublicClubLogoUpload(pathname: string): boolean {
  return PUBLIC_CLUB_LOGO_REGEX.test(pathname);
}

export function isPublicPostCoverUpload(pathname: string): boolean {
  return PUBLIC_POST_COVER_REGEX.test(pathname);
}

/**
 * Verifica si el path requiere autenticación.
 */
export function isProtectedPath(pathname: string): boolean {
  if (isPublicClubLogoUpload(pathname) || isPublicPostCoverUpload(pathname)) return false;
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * handleAuth — Guard de autenticación puro.
 *
 * Retorna:
 *   - null            → la petición puede continuar
 *   - NextResponse    → debe detener la cadena (401 o redirect)
 *
 * Se invoca desde middleware.ts pasando el request completo.
 * Los tests unitarios usan isProtectedPath() directamente.
 */
export async function handleAuth(request: NextRequest): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl;

  // Las rutas de auth de NextAuth nunca se protegen
  if (pathname.startsWith("/api/auth")) return null;
  if (!isProtectedPath(pathname)) return null;

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    // secureCookie solo en producción; en staging HTTP no funciona con true
    secureCookie: process.env.NODE_ENV === "production"
  });

  if (pathname.startsWith("/super-admin")) {
    if (!token?.tenantId) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    if (token.isSuperAdmin !== true) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return null;
  }

  if (pathname.startsWith("/uploads")) {
    if (!token?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const parts = pathname.split("/").filter(Boolean); // ["uploads", category, tenantId, file]
    const targetTenantId = parts[2];
    if (token.isSuperAdmin !== true && (!targetTenantId || token.tenantId !== targetTenantId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return null;
  }

  // Token con tenantId válido → acceso permitido
  if (token?.tenantId) return null;

  // Sin token: API → 401, página → redirect al home
  if (pathname.startsWith("/api")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // Cambia esto en handleAuth:
  return NextResponse.redirect(new URL("/auth/login", request.url));
}

