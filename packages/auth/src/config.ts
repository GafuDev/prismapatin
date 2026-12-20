import { compare } from "bcryptjs";
import type { NextAuthOptions, User as NextAuthUser } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import type { Role } from "@repo/types";

type AuthUser = NextAuthUser & { role: Role; tenantId: string; isSuperAdmin?: boolean };
type AuthRequest = { headers?: Headers | Record<string, string | string[] | undefined> };
type RateEntry = { count: number; expiresAt: number };

const loginAttempts = new Map<string, RateEntry>();
const maxLoginAttempts = process.env.NODE_ENV === "production" ? 5 : 1000;
const rateWindowMs = 60_000;
const sessionMaxAge = 60 * 60 * 8;

const credentialsSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(128),
  tenantSlug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/)
});

function assertAuthEnv(): void {
  try {
    if (!process.env.NEXTAUTH_SECRET) throw new Error("NEXTAUTH_SECRET is required");
    if (!process.env.NEXTAUTH_URL) throw new Error("NEXTAUTH_URL is required");
  } catch (error) {
    throw new Error(`Auth configuration failed: ${(error as Error).message}`);
  }
}

async function authorizeCredentials(
  credentials: unknown,
  request: AuthRequest
): Promise<AuthUser | null> {
  try {
    assertAuthEnv();
    const ip = getClientIp(request);
    const requestId = getHeader(request, "x-request-id");
    enforceLoginRateLimit(ip);
    const parsed = credentialsSchema.safeParse(credentials);
    if (!parsed.success) return logAuthFailure("invalid_credentials", requestId);
    const user = await findAuthorizedUser(parsed.data);
    if (!user) return logAuthFailure("invalid_credentials", requestId);
    loginAttempts.delete(ip);
    logger.info("Auth login succeeded", { requestId, tenantId: user.tenantId, userId: user.id });
    return user;
  } catch (error) {
    logger.error("Auth login failed", error, { requestId: getHeader(request, "x-request-id") });
    return null;
  }
}

export async function findAuthorizedUser(
  input: z.infer<typeof credentialsSchema>
): Promise<AuthUser | null> {
  try {
    const tenant = await prisma.tenant.findUnique({ where: { slug: input.tenantSlug } });
    if (!tenant) return null;
    const user = await prisma.user.findFirst({ where: userWhere(input, tenant.id) });
    if (!user || !(await compare(input.password, user.passwordHash))) return null;

    const member = await prisma.member.findFirst({
      where: { userId: user.id, tenantId: tenant.id }
    });
    // AUD-021: bloquear login de cuentas MEMBER cuya ficha Member fue eliminada
    if (!member && user.role === "MEMBER" && !user.isSuperAdmin) {
      logger.warn("Login blocked: member profile missing or deleted", {
        userId: user.id,
        tenantId: tenant.id,
      });
      return null;
    }
    // Validación COPPA: no permitir login a menores con consentimiento pendiente
    if (member && member.consentStatus === "PENDING") {
      logger.warn("Login blocked: minor consent pending", { userId: user.id, memberId: member.id });
      return null;
    }

    return {
      email: user.email,
      id: user.id,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId,
      isSuperAdmin: user.isSuperAdmin,
    };
  } catch {
    return null;
  }
}

function userWhere(input: z.infer<typeof credentialsSchema>, tenantId: string) {
  try {
    return { email: input.email.toLowerCase(), tenantId };
  } catch (error) {
    throw new Error(`Invalid credential lookup: ${(error as Error).message}`);
  }
}

function enforceLoginRateLimit(ip: string): void {
  try {
    const now = Date.now();
    const entry = loginAttempts.get(ip);
    const next =
      !entry || entry.expiresAt < now ? { count: 1, expiresAt: now + rateWindowMs } : entry;
    if (entry && entry.expiresAt >= now) next.count += 1;
    loginAttempts.set(ip, next);
    if (next.count > maxLoginAttempts) throw new Error("Too many login attempts");
  } catch (error) {
    throw new Error(`Rate limit failed: ${(error as Error).message}`);
  }
}

function getClientIp(request: AuthRequest): string {
  try {
    const forwarded = getHeader(request, "x-forwarded-for");
    return forwarded?.split(",")[0]?.trim() || getHeader(request, "x-real-ip") || "unknown";
  } catch {
    return "unknown";
  }
}

function getHeader(request: AuthRequest, name: string): string | undefined {
  try {
    if (request.headers instanceof Headers) return request.headers.get(name) ?? undefined;
    const value = request.headers?.[name] ?? request.headers?.[name.toLowerCase()];
    return Array.isArray(value) ? value[0] : value;
  } catch {
    return undefined;
  }
}

function logAuthFailure(reason: string, requestId?: string): null {
  try {
    logger.info("Auth login rejected", { reason, requestId });
    return null;
  } catch {
    return null;
  }
}

function cookiePrefix(): string {
  try {
    return process.env.NODE_ENV === "production" ? "__Secure-" : "";
  } catch {
    return "";
  }
}

function secureCookie(): boolean {
  try {
    return process.env.NODE_ENV === "production";
  } catch {
    return false;
  }
}

function cookieOptions() {
  return { httpOnly: true, sameSite: "strict" as const, path: "/", secure: secureCookie() };
}

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/auth/login",
  },

  callbacks: {
    jwt({ token, user }) {
      try {
        if (user) {
          Object.assign(token, {
            role: (user as AuthUser).role,
            tenantId: (user as AuthUser).tenantId,
            isSuperAdmin: (user as AuthUser).isSuperAdmin ?? false,
          });
        }
        return token;
      } catch {
        return token;
      }
    },
    session({ session, token }) {
      try {
        if (!session.user) return session;
        Object.assign(session.user, {
          id: token.sub,
          role: token.role,
          tenantId: token.tenantId,
          isSuperAdmin: token.isSuperAdmin ?? false,
        });
        return session;
      } catch {
        return session;
      }
    }
  },
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        tenantSlug: { label: "Tenant", type: "text" }
      },
      name: "Credentials",
      authorize: authorizeCredentials
    })
  ],
  cookies: {
    callbackUrl: {
      name: `${cookiePrefix()}next-auth.callback-url`,
      options: cookieOptions()
    },
    csrfToken: {
      name: `${cookiePrefix()}next-auth.csrf-token`,
      options: cookieOptions()
    },
    sessionToken: {
      name: `${cookiePrefix()}next-auth.session-token`,
      options: cookieOptions()
    }
  },
  session: { maxAge: sessionMaxAge, strategy: "jwt" }
};
