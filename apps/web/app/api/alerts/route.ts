/**
 * api/alerts/route.ts — Endpoint interno para reenvío seguro de alertas cliente.
 *
 * Protegido con validación estricta de schema y limitación de tamaño.
 */
import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { z } from "zod";
import { sendAlert } from "../../../lib/alerting";
import { rateLimit, getClientIp } from "../../../lib/rate-limit";

const alertSchema = z.object({
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
  level: z.enum(["info", "warning", "error", "critical"]),
  context: z.record(z.string(), z.unknown()).optional(),
});

// Maneja peticiones POST para reenviar alertas client-side al webhook de servidor
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const key = `alerts:user:${session.user.id || getClientIp(req)}`;
    const rl = await rateLimit(key, 10, 60);
    if (!rl.success) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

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
