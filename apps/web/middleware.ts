import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { maxBodyBytes } from "./app/lib/limits";
// handleAuth extraído a lib/auth-guard.ts para ser testeable directamente
import { handleAuth } from "./lib/auth-guard";
import { rateLimit, getClientIp } from "./lib/rate-limit";

export async function middleware(request: NextRequest) {
  const requestId = getRequestId(request);
  const rateLimitResponse = await handleRateLimits(request, requestId);
  if (rateLimitResponse) return rateLimitResponse;

  if (request.nextUrl.pathname.startsWith("/api/auth")) {
    return withSecurityHeaders(NextResponse.next(), request, requestId);
  }

  try {
    const cors = handleCors(request, requestId);
    if (cors) return cors;

    const guard = await handleRequestGuards(request, requestId);
    if (guard) return guard;

    const auth = await handleAuth(request);
    if (auth) return auth;

    return nextResponse(request, requestId);
  } catch {
    return guardedJson(request, requestId, "Forbidden", 403);
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};

// Buckets específicos de rate limiting distribuido
async function handleRateLimits(request: NextRequest, reqId: string): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request);

  if (pathname.startsWith("/api/auth")) {
    return checkRateLimit(request, reqId, `auth:${ip}`, 10, 60, true);
  }
  if (pathname.startsWith("/api/webhooks")) {
    // SEGURIDAD: Hasta que la API Key no esté verificada en F8, limitamos por IP
    return checkRateLimit(request, reqId, `webhook:${ip}`, 600, 60, false);
  }
  if (isFeedMutation(request)) {
    // SEGURIDAD: El member-id del header es spoofeable. Limitamos por IP aquí.
    // El límite de 30/min por miembro se hará dentro de la Server Action en F7.
    return checkRateLimit(request, reqId, `feed:${ip}`, 30, 60, false);
  }
  return null;
}

// Validación de cuota con política fail-closed (auth) o fail-open (resto)
async function checkRateLimit(
  req: NextRequest,
  id: string,
  key: string,
  limit: number,
  win: number,
  failClosed: boolean
): Promise<NextResponse | null> {
  try {
    const res = await rateLimit(key, limit, win);
    return res.success ? null : guardedJson(req, id, "Too many requests", 429);
  } catch {
    return failClosed ? guardedJson(req, id, "Rate limit unavailable", 429) : null;
  }
}

function isFeedMutation(request: NextRequest): boolean {
  const path = request.nextUrl.pathname;
  const isFeed = path.startsWith("/api/feed") || path.startsWith("/api/posts");
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
  return isFeed && isMutation;
}

async function handleRequestGuards(
  request: NextRequest,
  requestId: string
): Promise<NextResponse | null> {
  try {
    if (isHealthPath(request)) return null;
    if (isPayloadTooLarge(request))
      return guardedJson(request, requestId, "Request body too large", 413);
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
    return [...primary, ...extra].filter(Boolean).map((o) => o.replace(/\/$/, ""));
  } catch {
    return [];
  }
}

function isPayloadTooLarge(request: NextRequest): boolean {
  const size = Number(request.headers.get("content-length") ?? 0);
  return Number.isFinite(size) && size > maxBodyBytes;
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
  headers.set("x-correlation-id", requestId);
  return withSecurityHeaders(NextResponse.next({ request: { headers } }), request, requestId);
}

function getRequestId(request: NextRequest): string {
  return request.headers.get("x-request-id") || crypto.randomUUID();
}

function csp(): string {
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
