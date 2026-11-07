/**
 * api/sentry-tunnel/route.ts
 *
 * Endpoint interno para reenvío seguro de telemetría hacia Sentry.
 * Evita bloqueos por extensiones de privacidad sin exponer el DSN directamente.
 *
 * SEGURIDAD:
 * - Valida que el host y el project ID del sobre coincidan exactamente
 *   con el DSN configurado para evitar abusos como proxy abierto.
 */
import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const rawBody = await req.text();
    const firstLine = rawBody.split("\n")[0];
    if (!firstLine) {
      return NextResponse.json({ error: "Empty envelope" }, { status: 400 });
    }

    const header = JSON.parse(firstLine) as { dsn?: string };
    if (!header.dsn) {
      return NextResponse.json({ error: "Missing DSN in envelope header" }, { status: 400 });
    }

    const envelopeDsn = new URL(header.dsn);
    const configuredDsnRaw = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

    if (!configuredDsnRaw) {
      return NextResponse.json({ error: "Sentry not configured" }, { status: 503 });
    }

    const configuredDsn = new URL(configuredDsnRaw);

    // Valida que el host de destino sea idéntico al DSN autorizado
    if (envelopeDsn.hostname !== configuredDsn.hostname) {
      return NextResponse.json({ error: "Forbidden target host" }, { status: 403 });
    }

    // Valida que el project ID sea idéntico al autorizado
    const targetProjectId = envelopeDsn.pathname.replace(/^\//, "");
    const expectedProjectId = configuredDsn.pathname.replace(/^\//, "");
    if (targetProjectId !== expectedProjectId) {
      return NextResponse.json({ error: "Forbidden project ID" }, { status: 403 });
    }

    const upstreamUrl = `https://${envelopeDsn.hostname}/api/${targetProjectId}/envelope/`;
    const upstreamResponse = await fetch(upstreamUrl, {
      method: "POST",
      body: rawBody,
      headers: {
        "Content-Type": "application/x-sentry-envelope"
      }
    });

    return new NextResponse(upstreamResponse.body, {
      status: upstreamResponse.status
    });
  } catch {
    return NextResponse.json({ error: "Internal tunnel error" }, { status: 500 });
  }
}
