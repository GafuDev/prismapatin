import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { maxBodyBytes } from "./app/lib/limits";

type RateEntry = { count: number; expiresAt: number };

const rateLimits = new Map<string, RateEntry>();
const rateLimitMax = 50; //cambiar esto en prod a 20
const rateLimitWindowMs = 60_000;

export async function middleware(request: NextRequest) {
  const requestId = getRequestId(request);
  const pathname = request.nextUrl.pathname;

  // 1. EXCEPCIÓN DE AUTH: Vital para evitar el 403 en el login
  if (pathname.startsWith("/api/auth")) {
    return withSecurityHeaders(NextResponse.next(), request, requestId);
  }

  try {
    // 2. CORS Guard
    const cors = handleCors(request, requestId);
    if (cors) return cors;

    // 3. Payload & Rate Limit Guards
    const guard = await handleRequestGuards(request, requestId);
    if (guard) return guard;

    // 4. Auth Guard (Solo para rutas protegidas)
    const authResponse = await handleAuth(request);
    if (authResponse) return authResponse;

    return nextResponse(request, requestId);
  } catch {
    // Fallback de seguridad: Si algo falla, bloqueamos por defecto
    return withSecurityHeaders(
      NextResponse.json({ error: "Forbidden", requestId }, { status: 403 }),
      request,
      requestId
    );
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};

async function handleAuth(request: NextRequest): Promise<NextResponse | null> {
  const pathname = request.nextUrl.pathname;

  // Solo protegemos dashboard y APIs sensibles
  if (!pathname.startsWith("/dashboard") && !pathname.startsWith("/api/posts")) {
    return null;
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    // En desarrollo (HTTP), secureCookie debe ser false para que el login funcione
    secureCookie: process.env.NODE_ENV === "production"
  });

  if (token?.tenantId) return null;

  return pathname.startsWith("/api")
    ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    : NextResponse.redirect(new URL("/", request.url));
}

async function handleRequestGuards(
  request: NextRequest,
  requestId: string
): Promise<NextResponse | null> {
  try {
    if (isHealthPath(request)) return null;
    if (isPayloadTooLarge(request))
      return guardedJson(request, requestId, "Request body too large", 413);
    if (isRateLimitedPath(request) && isRateLimited(request))
      return guardedJson(request, requestId, "Too many requests", 429);
    return null;
  } catch {
    return guardedJson(request, requestId, "Forbidden", 403);
  }
}

function isHealthPath(request: NextRequest): boolean {
  return request.nextUrl.pathname === "/api/health";
}

function handleCors(request: NextRequest, requestId: string): NextResponse | null {
  try {
    if (!isApiPath(request) || isHealthPath(request)) return null;
    if (!isAllowedOrigin(request)) return guardedJson(request, requestId, "Forbidden", 403);
    if (request.method !== "OPTIONS") return null;
    return withSecurityHeaders(new NextResponse(null, { status: 204 }), request, requestId);
  } catch {
    return guardedJson(request, requestId, "Forbidden", 403);
  }
}

function withSecurityHeaders(
  response: NextResponse,
  request: NextRequest,
  requestId: string
): NextResponse {
  try {
    response.headers.set("x-request-id", requestId);
    response.headers.set("x-correlation-id", requestId);
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
    response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    response.headers.set("Content-Security-Policy", csp());
    setCorsHeaders(response, request);
    return response;
  } catch {
    return response;
  }
}

function setCorsHeaders(response: NextResponse, request: NextRequest): void {
  try {
    const origin = request.headers.get("origin");
    if (origin && isAllowedOrigin(request))
      response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
    response.headers.set("Access-Control-Allow-Credentials", "true");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  } catch {
    response.headers.set("Vary", "Origin");
  }
}

function isAllowedOrigin(request: NextRequest): boolean {
  try {
    const origin = request.headers.get("origin");
    if (!origin) return true;
    const normalizedOrigin = origin.replace(/\/$/, "");
    return allowedOrigins().includes(normalizedOrigin);
  } catch {
    return false;
  }
}

function allowedOrigins(): string[] {
  try {
    const primary = process.env.NEXTAUTH_URL ? [process.env.NEXTAUTH_URL] : [];
    const extra = process.env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()) ?? [];
    return [...primary, ...extra].filter(Boolean).map((o) => o.replace(/\/$/, "")); // Normalize: remove trailing slashes
  } catch {
    return [];
  }
}

function isRateLimitedPath(request: NextRequest): boolean {
  return (
    request.nextUrl.pathname.startsWith("/api/posts") ||
    request.nextUrl.pathname.startsWith("/api/auth")
  );
}

function isPayloadTooLarge(request: NextRequest): boolean {
  const size = Number(request.headers.get("content-length") ?? 0);
  return Number.isFinite(size) && size > maxBodyBytes;
}

function isRateLimited(request: NextRequest): boolean {
  const key = `${clientIp(request)}:${request.nextUrl.pathname}`;
  const now = Date.now();
  const entry = rateLimits.get(key);
  const next =
    !entry || entry.expiresAt < now ? { count: 1, expiresAt: now + rateLimitWindowMs } : entry;
  if (entry && entry.expiresAt >= now) next.count += 1;
  rateLimits.set(key, next);
  return next.count > rateLimitMax;
}

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isApiPath(request: NextRequest): boolean {
  return request.nextUrl.pathname.startsWith("/api");
}

function guardedJson(
  request: NextRequest,
  requestId: string,
  error: string,
  status: number
): NextResponse {
  return withSecurityHeaders(NextResponse.json({ error }, { status }), request, requestId);
}

function nextResponse(request: NextRequest, requestId: string): NextResponse {
  const headers = new Headers(request.headers);
  headers.set("x-request-id", requestId);
  return withSecurityHeaders(NextResponse.next({ request: { headers } }), request, requestId);
}

function getRequestId(request: NextRequest): string {
  return request.headers.get("x-request-id") || crypto.randomUUID();
}

function csp(): string {
  // Hardening: Permitimos localhost/127.0.0.1 solo en connect-src para el handshake de Auth
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://www.transparenttextures.com",
    "font-src 'self' data:",
    "connect-src 'self' http://localhost:3000 http://127.0.0.1:3000",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'"
  ].join("; ");
}
