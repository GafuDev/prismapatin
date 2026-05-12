import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@repo/auth";
import type { SessionClaims } from "@repo/types";

const sessionSchema = z.object({
  user: z.object({
    id: z.string().cuid(),
    role: z.enum(["OWNER", "ADMIN", "COACH", "MEMBER"]),
    tenantId: z.string().cuid()
  })
});

export function getTenantFilter(session: SessionClaims): { tenantId: string } {
  try {
    return { tenantId: z.string().cuid().parse(session.tenantId) };
  } catch (error) {
    throw new Error(`Tenant filter failed: ${(error as Error).message}`);
  }
}

export async function requireSessionClaims(): Promise<SessionClaims> {
  try {
    const session = sessionSchema.parse(await getServerSession(authOptions));
    return { role: session.user.role, tenantId: session.user.tenantId, userId: session.user.id };
  } catch {
    throw new Error("Unauthorized");
  }
}
