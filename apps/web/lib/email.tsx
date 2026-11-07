/**
 * email.tsx — Servicio de emails transaccionales con Resend (Fase 9).
 * Implementa degradación controlada si no hay API key y timeout de 10s.
 */
import { Resend } from "resend";
import { render } from "@react-email/render";
import * as React from "react";
import type { ReactElement } from "react";
import { logger } from "@repo/logger";
import { env } from "../env";
import { GuardianConsentEmail } from "../emails/GuardianConsentEmail";
import { StreakReminderEmail } from "../emails/StreakReminderEmail";

interface SendEmailParams {
  to: string;
  subject: string;
  react: ReactElement;
}

interface SendEmailResult {
  ok: boolean;
  error?: string;
}

function getResendClient(): Resend | null {
  if (!env.RESEND_API_KEY) return null;
  return new Resend(env.RESEND_API_KEY);
}

function getDomainForLogging(email: string): string {
  const parts = email.split("@");
  return parts.length > 1 ? `@${parts[1]}` : "@unknown";
}

export async function sendEmail({ to, subject, react }: SendEmailParams): Promise<SendEmailResult> {
  const client = getResendClient();
  if (!client) {
    logger.warn("[EmailService] RESEND_API_KEY no configurada — email omitido");
    return { ok: false, error: "email_not_configured" };
  }

  const from = env.RESEND_FROM_EMAIL || "noreply@prismapatin.cl";
  const domain = getDomainForLogging(to);

  try {
    const html = await render(react);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);

    const sendPromise = client.emails.send({
      from,
      to,
      subject,
      html,
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      controller.signal.addEventListener("abort", () => reject(new Error("Timeout de envío")));
    });

    try {
      await Promise.race([sendPromise, timeoutPromise]);
      logger.info("[EmailService] Email enviado con éxito", { domain });
      return { ok: true };
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    logger.error("[EmailService] Fallo al enviar email", {
      domain,
      error: err instanceof Error ? err.message : String(err),
    });
    return { ok: false, error: "send_failed" };
  }
}

export async function sendGuardianConsentEmail(
  email: string,
  consentUrlOrToken: string,
  athleteName: string
): Promise<SendEmailResult> {
  const consentUrl = consentUrlOrToken.startsWith("http")
    ? consentUrlOrToken
    : `${process.env.NEXTAUTH_URL || ""}/auth/consent?token=${consentUrlOrToken}`;

  return sendEmail({
    to: email,
    subject: `Consentimiento de Tutor — Prisma Patín (${athleteName})`,
    react: <GuardianConsentEmail athleteName={athleteName} consentUrl={consentUrl} />,
  });
}

export async function sendStreakReminderEmail(
  email: string,
  athleteName: string,
  days: number,
  dashboardUrl?: string
): Promise<SendEmailResult> {
  const url = dashboardUrl || `${process.env.NEXTAUTH_URL || ""}/dashboard`;

  return sendEmail({
    to: email,
    subject: `¡Sigue tu racha, ${athleteName}! — Prisma Patín`,
    react: <StreakReminderEmail athleteName={athleteName} days={days} dashboardUrl={url} />,
  });
}

