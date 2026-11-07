/**
 * apps/web/lib/rate-limit.ts
 *
 * Rate limiting distribuido con Upstash Redis y algoritmo Sliding Window.
 * Incluye fallback automático a memoria local para entornos sin Redis configurado.
 */
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
};

// Almacén en memoria para desarrollo o contingencia
const memoryStore = new Map<string, number[]>();

/**
 * Sanitiza y extrae la IP real del cliente para prevenir IP spoofing.
 */
export function getClientIp(request: Request | { headers: Headers }): string {
  const xForwardedFor = request.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const firstIp = xForwardedFor.split(",")[0]?.trim();
    if (firstIp && isValidIp(firstIp)) return firstIp;
  }

  const xRealIp = request.headers.get("x-real-ip")?.trim();
  if (xRealIp && isValidIp(xRealIp)) return xRealIp;

  return "127.0.0.1";
}

function isValidIp(ip: string): boolean {
  const ipv4 = /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
  const ipv6 = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$/;
  return ipv4.test(ip) || ipv6.test(ip);
}

// Inicialización condicional del cliente Redis
let redisClient: Redis | null = null;
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  redisClient = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN
  });
}

const ratelimitCache = new Map<string, Ratelimit>();

function getRedisLimiter(limit: number, windowSeconds: number): Ratelimit | null {
  if (!redisClient) return null;
  const key = `${limit}:${windowSeconds}`;
  let limiter = ratelimitCache.get(key);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: redisClient,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
      analytics: false,
      prefix: "patinaje:ratelimit"
    });
    ratelimitCache.set(key, limiter);
  }
  return limiter;
}

/**
 * Algoritmo de ventana deslizante en memoria cuando no hay conexión a Redis.
 */
function memorySlidingWindow(key: string, limit: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const timestamps = (memoryStore.get(key) || []).filter((ts) => ts > now - windowMs);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    return { success: false, limit, remaining: 0, reset: oldest + windowMs };
  }

  timestamps.push(now);
  memoryStore.set(key, timestamps);
  return { success: true, limit, remaining: limit - timestamps.length, reset: now + windowMs };
}

/**
 * Aplica rate limit a una clave arbitraria con límite y ventana en segundos.
 */
export async function rateLimit(
  key: string,
  limit: number,
  window: number = 60
): Promise<RateLimitResult> {
  const limiter = getRedisLimiter(limit, window);
  if (!limiter) {
    return memorySlidingWindow(key, limit, window);
  }

  const res = await limiter.limit(key);
  return {
    success: res.success,
    limit: res.limit,
    remaining: res.remaining,
    reset: res.reset
  };
}

/**
 * Aplica rate limit extrayendo la IP real y sanitizada de la petición.
 */
export async function rateLimitByIp(
  request: Request | { headers: Headers },
  limit: number,
  window: number = 60,
  prefix: string = "ip"
): Promise<RateLimitResult> {
  const ip = getClientIp(request);
  return rateLimit(`${prefix}:${ip}`, limit, window);
}

/**
 * Resetea el almacenamiento en memoria (para entorno de pruebas).
 */
export function resetMemoryRateLimit(): void {
  memoryStore.clear();
}

