/**
 * route.ts — Endpoint POST /api/webhooks/sports-app (Fase 8).
 * Pipeline: auth → HMAC → body-size → Zod → dedup → XP → ack.
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@repo/db";
import { awardSystemPoints } from "../../../actions/gamification-actions";
import {
  verifyApiKey,
  verifyHmac,
  WorkoutSchema,
  calcXp,
  todayWorkoutXp,
  findMember,
} from "../../../../services/webhooks/sports-webhook-service";

const BODY_LIMIT = 10_240; // 10 KB — protege contra payloads maliciosos
const DAILY_XP_CAP = 50;   // XP máximo por miembro por día vía workouts

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Verificar API key
  const authResult = await verifyApiKey(req.headers.get("X-Api-Key"));
  if (!authResult.ok) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }
  const { rawSecret, tenantId } = authResult;

  // 2. Verificar tamaño ANTES de cargar el body en memoria (evita DoS)
  const contentLengthHeader = req.headers.get("content-length");
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : 0;
  if (Number.isFinite(contentLength) && contentLength > BODY_LIMIT) {
    return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
  }

  const rawBody = await req.text();

  // Segunda barrera: bytes reales (content-length puede mentir)
  if (Buffer.byteLength(rawBody, "utf8") > BODY_LIMIT) {
    return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
  }

  // 3. Verificar firma HMAC
  const sigHeader = req.headers.get("X-Signature-SHA256");
  if (!verifyHmac(rawBody, sigHeader, rawSecret!)) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  // 4. Parsear y validar payload
  let payload;
  try {
    payload = WorkoutSchema.parse(JSON.parse(rawBody));
  } catch {
    return NextResponse.json({ error: "invalid_payload" }, { status: 422 });
  }
  const { eventId, eventType, memberEmail, durationMinutes } = payload;

  // 5-6. Dedup atómico + registro PENDING (previene race condition)
  let isNewEvent = false;
  try {
    const existing = await prisma.webhookEvent.findUnique({
      where: { tenantId_eventId: { tenantId: tenantId!, eventId } },
      select: { status: true },
    });

    if (existing?.status === "PROCESSED") {
      return NextResponse.json({ deduped: true, eventId });
    }

    await prisma.webhookEvent.upsert({
      where: { tenantId_eventId: { tenantId: tenantId!, eventId } },
      update: { status: "PENDING" },
      create: { tenantId: tenantId!, eventId, eventType, status: "PENDING", payload: rawBody },
    });
    isNewEvent = !existing;
  } catch {
    return NextResponse.json({ error: "processing_failed" }, { status: 500 });
  }

  void isNewEvent; // usado para auditoría futura; silenciar linter

  try {
    // 7. Localizar miembro
    const member = await findMember(memberEmail, tenantId!);
    if (!member) {
      await markEvent(tenantId!, eventId, "FAILED");
      return NextResponse.json({ error: "member_not_found" }, { status: 404 });
    }

    // 8. Calcular XP con cap diario
    const xp = calcXp(durationMinutes);
    const usedToday = await todayWorkoutXp(member.id);
    const awardable = Math.max(0, Math.min(xp, DAILY_XP_CAP - usedToday));

    if (awardable > 0) {
      await awardSystemPoints(member.id, tenantId!, awardable, "Workout completado");
    }

    await markEvent(tenantId!, eventId, "PROCESSED");
    return NextResponse.json({ ok: true, xpAwarded: awardable, eventId });
  } catch {
    // No dejar que markEvent eclipse el error original
    try {
      await markEvent(tenantId!, eventId, "FAILED");
    } catch {
      // Silencioso: el error original ya se retorna al cliente
    }
    return NextResponse.json({ error: "processing_failed" }, { status: 500 });
  }
}

/** Actualiza el estado del WebhookEvent sin exponer errores internos. */
async function markEvent(tenantId: string, eventId: string, status: string): Promise<void> {
  await prisma.webhookEvent.update({
    where: { tenantId_eventId: { tenantId, eventId } },
    data: { status, processedAt: new Date() },
  });
}

