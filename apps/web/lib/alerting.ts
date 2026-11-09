/**
 * alerting.ts — Servicio centralizado de alertas críticas (Slack + Email).
 *
 * Características:
 * - Tolerante a fallos: no bloquea ni detiene el flujo principal de la aplicación.
 * - Timeout configurable vía env (ALERT_TIMEOUT_MS, default 8s) con AbortController.
 * - Soporte universal (runtime de servidor y cliente via proxy /api/alerts).
 */
import type { ReactElement } from "react";
import * as React from "react";
import { logger } from "@repo/logger";

export type AlertLevel = "info" | "warning" | "error" | "critical";

export interface AlertPayload {
  title: string;
  message: string;
  level: AlertLevel;
  context?: Record<string, unknown>;
}

export interface AlertResult {
  ok: boolean;
  slack: boolean;
  email: boolean;
  error?: string;
}

// Determina si un nivel de evento amerita disparar una alerta externa
export function shouldSendAlert(level: AlertLevel): boolean {
  return level === "error" || level === "critical";
}

// Construye el payload en formato Block Kit para Slack
function buildSlackBlocks(payload: AlertPayload) {
  const icon = payload.level === "critical" ? "🚨" : "⚠️";
  const header = `*${icon} [${payload.level.toUpperCase()}] ${payload.title}*`;
  const contextStr = payload.context ? `\`\`\`${JSON.stringify(payload.context, null, 2)}\`\`\`` : "";
  return {
    text: `${icon} [${payload.level.toUpperCase()}] ${payload.title}: ${payload.message}`,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `${header}\n>${payload.message}` } },
      ...(contextStr ? [{ type: "section", text: { type: "mrkdwn", text: `*Context:*\n${contextStr}` } }] : []),
    ],
  };
}

// Envía notificación HTTP POST al Webhook de Slack con protección de timeout
export async function sendSlackAlert(
  webhookUrl: string,
  payload: AlertPayload,
  timeoutMs?: number
): Promise<boolean> {
  if (!webhookUrl) return false;
  const timeout = timeoutMs ?? Number(process.env.ALERT_TIMEOUT_MS ?? 8_000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildSlackBlocks(payload)),
      signal: controller.signal,
    });
    return res.ok;
  } catch (err) {
    logger.warn("[Alerting] Fallo o timeout webhook Slack", {
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  } finally {
    clearTimeout(timer);
  }
}

// Envía email de alerta crítica utilizando el servicio Resend configurado
export async function sendEmailAlert(toEmail: string, payload: AlertPayload): Promise<boolean> {
  if (!toEmail || typeof window !== "undefined") return false;
  try {
    const { sendEmail } = await import("./email");
    const emailElement: ReactElement = React.createElement(
      "div",
      null,
      React.createElement("h2", null, `Alerta [${payload.level.toUpperCase()}]: ${payload.title}`),
      React.createElement("p", null, payload.message),
      payload.context ? React.createElement("pre", null, JSON.stringify(payload.context, null, 2)) : null
    );
    const result = await sendEmail({
      to: toEmail,
      subject: `[ALERTA ${payload.level.toUpperCase()}] ${payload.title}`,
      react: emailElement,
    });
    return result.ok;
  } catch (err) {
    logger.warn("[Alerting] Error al despachar email de alerta", {
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

// Despacha alerta desde el cliente del navegador hacia el proxy interno
async function dispatchClientAlert(payload: AlertPayload): Promise<AlertResult> {
  try {
    await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    return { ok: true, slack: true, email: true };
  } catch (err) {
    return { ok: false, slack: false, email: false, error: String(err) };
  }
}

// Despacha alertas en el servidor conectando Slack y Email en paralelo
async function dispatchServerAlert(payload: AlertPayload): Promise<AlertResult> {
  const slackUrl = process.env.SLACK_ALERT_WEBHOOK_URL || "";
  const emailTo = process.env.ALERT_EMAIL_TO || "";
  const [slackOk, emailOk] = await Promise.all([
    slackUrl ? sendSlackAlert(slackUrl, payload) : Promise.resolve(false),
    emailTo ? sendEmailAlert(emailTo, payload) : Promise.resolve(false),
  ]);
  return { ok: slackOk || emailOk, slack: slackOk, email: emailOk };
}

// Punto de entrada principal para emisión de alertas
export async function sendAlert(payload: AlertPayload): Promise<AlertResult> {
  if (!shouldSendAlert(payload.level)) {
    return { ok: true, slack: false, email: false };
  }
  try {
    if (typeof window !== "undefined") {
      return await dispatchClientAlert(payload);
    }
    return await dispatchServerAlert(payload);
  } catch (err) {
    logger.error("[Alerting] Fallo inesperado en sendAlert", {
      error: err instanceof Error ? err.message : String(err),
    });
    return { ok: false, slack: false, email: false, error: "dispatch_failed" };
  }
}
