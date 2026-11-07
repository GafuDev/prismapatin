/**
 * sports-webhook-service.ts — Lógica de negocio del webhook deportivo (Fase 8).
 * Mantiene route.ts delgado y los motores de gamificación sin modificar.
 */
import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@repo/db";
import { decryptSecret, computeHmac, safeCompare } from "../../lib/crypto";
import { env } from "../../env";

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface AuthResult {
  ok: boolean;
  status: number;
  error?: string;
  rawSecret?: string;
  tenantId?: string;
}

export interface WorkoutPayload {
  eventId: string;
  eventType: string;
  memberEmail: string;
  durationMinutes: number;
}

// ── Validación de payload ────────────────────────────────────────────────────

export const WorkoutSchema = z.object({
  eventId: z.string().min(1),
  eventType: z.string().min(1),
  memberEmail: z.string().email(),
  durationMinutes: z.number().int().positive(),
});

// ── Auth: valida API key y firma HMAC ────────────────────────────────────────

export async function verifyApiKey(
  header: string | null
): Promise<AuthResult> {
  if (!header) return { ok: false, status: 401, error: "missing_api_key" };

  const [keyId, secret] = header.split(".");
  if (!keyId || !secret) return { ok: false, status: 401, error: "malformed_api_key" };

  const record = await prisma.apiKey.findUnique({ where: { keyId } });
  if (!record || !record.isActive || record.revokedAt) {
    return { ok: false, status: 401, error: "invalid_api_key" };
  }

  const match = await compare(secret, record.keyHash);
  if (!match) return { ok: false, status: 401, error: "invalid_api_key" };

  if (!env.ENCRYPTION_KEY) {
    return { ok: false, status: 503, error: "encryption_not_configured" };
  }

  let rawSecret: string;
  try {
    rawSecret = decryptSecret(record.secretEncrypted, env.ENCRYPTION_KEY);
  } catch {
    return { ok: false, status: 401, error: "invalid_api_key" };
  }

  return { ok: true, status: 200, rawSecret, tenantId: record.tenantId };
}

export function verifyHmac(rawBody: string, signature: string | null, rawSecret: string): boolean {
  if (!signature) return false;
  // La firma puede llegar como "sha256=<hex>" o solo "<hex>"
  const expected = computeHmac(rawBody, rawSecret);
  const received = signature.startsWith("sha256=") ? signature.slice(7) : signature;
  return safeCompare(expected, received);
}

// ── XP: cálculo con cap diario ───────────────────────────────────────────────

export function calcXp(durationMinutes: number): number {
  if (durationMinutes >= 60) return 50;
  if (durationMinutes >= 30) return 30;
  return 15;
}

/** Suma XP otorgados hoy por workouts para un miembro (evita doble conteo). */
export async function todayWorkoutXp(memberId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const logs = await prisma.pointLog.findMany({
    where: {
      memberId,
      createdAt: { gte: startOfDay },
      type: "system",
      reason: "Workout completado",
    },
    select: { points: true },
  });

  return logs.reduce((sum, l) => sum + l.points, 0);
}

/** Localiza un miembro por email dentro del tenant. */
export async function findMember(email: string, tenantId: string) {
  return prisma.member.findFirst({
    where: { tenantId, user: { email } },
    select: { id: true },
  });
}

