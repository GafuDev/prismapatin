/**
 * api/alerts/route.ts — Endpoint interno para reenvío seguro de alertas cliente.
 *
 * Protegido con validación estricta de schema y limitación de tamaño.
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { sendAlert } from "../../../lib/alerting";

const alertSchema = z.object({
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
  level: z.enum(["info", "warning", "error", "critical"]),
  context: z.record(z.string(), z.unknown()).optional(),
});

// Maneja peticiones POST para reenviar alertas client-side al webhook de servidor
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const json = await req.json();
    const parsed = alertSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const result = await sendAlert(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
