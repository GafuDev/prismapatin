/**
 * middleware.ts — Seguridad global, CORS, rate limit distribuido y auth.
 *
 * Orden de ejecución:
 * 1. Rate limit distribuido (Upstash) — solo POST a /api/auth/* (no bloquea polling).
 * 2. Excepción /api/auth/* (passthrough con headers de seguridad).
 * 3. CORS guard.
 * 4. Payload size + rate limit general.
 * 5. Auth guard (rutas protegidas).
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { maxBodyBytes } from "./app/lib/limits";
import { handleAuth } from "./lib/auth-guard";
import { rateLimit, getClientIp } from "./lib/rate-limit";

export async function middleware(request: NextRequest) {
  const requestId = getRequestId(request);

  // 1. Rate limit distribuido (Redis/Upstash)
  const rateLimitResponse = await handleRateLimits(request, requestId);
  if (rateLimitResponse) return rateLimitResponse;

  // 2. Excepción auth: passthrough con headers de seguridad
  if (request.nextUrl.pathname.startsWith("/api/auth")) {
    return withSecurityHeaders(NextResponse.next(), request, requestId);
  }

  try {
    // 3. CORS guard
    const cors = handleCors(request, requestId);
    if (cors) return cors;

    // 4. Payload guards
    const guard = await handleRequestGuards(request, requestId);
    if (guard) return guard;

    // 5. Auth guard
    const authResponse = await handleAuth(request);
    if (authResponse) return authResponse;

    return nextResponse(request, requestId);
  } catch {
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

/**
 * Aplica rate limit por bucket. Retorna NextResponse 429 si se excede.
 * Solo aplica a endpoints sensibles (no bloquea GETs de polling).
 */
async function handleRateLimits(request: NextRequest, reqId: string): Promise<NextResponse | null> {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request);

  // Solo limitar POSTs de auth (evita bloquear polling a /api/auth/session y /api/auth/csrf)
  const authWritePaths = ["/api/auth/callback", "/api/auth/signin", "/api/auth/signout"];
  const isAuthWrite = authWritePaths.some((p) => pathname.startsWith(p)) && request.method === "POST";
  if (isAuthWrite) {
    return checkRateLimit(request, reqId, `auth:${ip}`, 10, 60, true);
  }

  if (pathname.startsWith("/api/webhooks")) {
    // Hasta que la API key esté verificada (Fase 8), limitamos por IP
    return checkRateLimit(request, reqId, `webhook:${ip}`, 600, 60, false);
  }

  if (isFeedMutation(request)) {
    // Hasta que memberId esté verificado en sesión, limitamos por IP
    return checkRateLimit(request, reqId, `feed:${ip}`, 30, 60, false);
  }

  if (pathname.startsWith("/api/alerts") && request.method === "POST") {
    const hasSessionCookie = Boolean(
      request.cookies.get("__Secure-next-auth.session-token")?.value ??
        request.cookies.get("next-auth.session-token")?.value
    );
    const bucket = hasSessionCookie ? `alerts:${ip}` : `alerts:anon:${ip}`;
    const maxReq = hasSessionCookie ? 10 : 30;
    return checkRateLimit(request, reqId, bucket, maxReq, 60, false);
  }

  return null;
}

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
    response.headers.set("Content-Security-Policy", buildCspHeader(process.env.NODE_ENV === "production"));
    if (process.env.CSP_REPORT_ONLY === "true") {
      const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
      response.headers.set("Content-Security-Policy-Report-Only", buildStrictReportCsp(nonce));
    }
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
  if (!Number.isFinite(size)) return false;
  const limit = isApiPath(request) ? maxBodyBytes : 15 * 1024 * 1024;
  return size > limit;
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

export function buildCspHeader(isProd: boolean): string {
  const scriptSrc = isProd
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";
  const connectSrc = isProd
    ? "connect-src 'self'"
    : "connect-src 'self' http://localhost:3000 http://127.0.0.1:3000";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://www.transparenttextures.com",
    "font-src 'self' data:",
    connectSrc,
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
  ].join("; ");
}

export function buildStrictReportCsp(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://www.transparenttextures.com",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'self'",
  ].join("; ");
}