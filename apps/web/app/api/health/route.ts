import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@repo/db";
import { logger } from "@repo/logger";
import type { HealthResponse } from "@repo/types";
import { getServerEnv } from "../../lib/env";
//import { jsonError } from "../../lib/http";

export async function GET(
  request: NextRequest
): Promise<NextResponse<HealthResponse | { status: "error"; database: "error" }>> {
  const requestId = request.headers.get("x-request-id") || "unknown";
  try {
    // Validate that we can at least reach the env
    getServerEnv();

    // Check DB connection with a timeout
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => setTimeout(() => reject(new Error("Database timeout")), 5000))
    ]);

    logger.info("Health check succeeded", { requestId });
    return NextResponse.json({ database: "ok", status: "ok" });
  } catch (error) {
    logger.error("Health check failed", error, { requestId });
    return NextResponse.json(
      { status: "error", database: "error" },
      { status: 503 }
    );
  }
}
