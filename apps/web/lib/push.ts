/**
 * push.ts — Web Push helpers (server-side).
 * VAPID + web-push para enviar notificaciones a suscripciones guardadas.
 * Si VAPID no configurado → no-op silencioso (degradación controlada).
 */
import * as webpushNs from "web-push";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";

let vapidConfigured = false;

function ensureVapid(): boolean {
  if (vapidConfigured) return true;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "mailto:soporte@prismapatin.cl";
  if (!publicKey || !privateKey) return false;
  webpushNs.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  icon?: string;
  tag?: string;
}

async function handlePushError(subId: string, error: unknown, memberId?: string) {
  const statusCode = (error as { statusCode?: number }).statusCode;
  if (statusCode === 410 || statusCode === 404) {
    await prisma.pushSubscription.delete({ where: { id: subId } }).catch(() => {});
  } else if (memberId) {
    logger.warn("[push] Error enviando", { memberId, error: String(error) });
  }
}

async function sendToSub(
  sub: { id: string; endpoint: string; p256dh: string; auth: string },
  payloadStr: string,
  memberId?: string
): Promise<boolean> {
  try {
    await webpushNs.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      payloadStr
    );
    return true;
  } catch (error: unknown) {
    await handlePushError(sub.id, error, memberId);
    return false;
  }
}

export async function sendPushToMember(
  memberId: string,
  payload: PushPayload
): Promise<{ sent: number; failed: number }> {
  if (!ensureVapid()) {
    logger.warn("[push] VAPID no configurado — push omitido");
    return { sent: 0, failed: 0 };
  }
  const subs = await prisma.pushSubscription.findMany({ where: { memberId } });
  if (subs.length === 0) return { sent: 0, failed: 0 };

  const payloadStr = JSON.stringify(payload);
  let sent = 0;
  let failed = 0;
  for (const sub of subs) {
    const ok = await sendToSub(sub, payloadStr, memberId);
    if (ok) sent++;
    else failed++;
  }
  return { sent, failed };
}

export async function sendPushToTenant(
  tenantId: string,
  payload: PushPayload
): Promise<{ sent: number; failed: number }> {
  if (!ensureVapid()) return { sent: 0, failed: 0 };
  const subs = await prisma.pushSubscription.findMany({ where: { tenantId } });
  if (subs.length === 0) return { sent: 0, failed: 0 };

  const payloadStr = JSON.stringify(payload);
  let sent = 0;
  let failed = 0;
  for (const sub of subs) {
    const ok = await sendToSub(sub, payloadStr);
    if (ok) sent++;
    else failed++;
  }
  return { sent, failed };
}
