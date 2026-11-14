"use server";

import { z } from "zod";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "../../lib/action-logger";

// Schema interno sin export (regla use server)
const accountSchema = z.object({
  displayName: z.string().max(50).optional().or(z.literal("")),
  bio: z.string().max(280).optional().or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
});

type AccountData = z.infer<typeof accountSchema>;

// Persiste cambios de cuenta en base de datos
async function saveMemberAccount(memberId: string, data: AccountData) {
  await prisma.member.update({
    where: { id: memberId },
    data: {
      displayName: data.displayName?.trim() || null,
      bio: data.bio?.trim() || null,
      phone: data.phone?.trim() || null,
      email: data.email?.trim() || null,
    },
  });
  revalidatePath("/dashboard/settings/account");
  revalidatePath("/dashboard/profile");
}

// Actualiza los datos personales del miembro autenticado
export async function updateMyAccountAction(input: unknown) {
  return withActionLogging("updateMyAccountAction", async () => {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user?.tenantId || !session.user.id) {
        return { success: false, error: "UNAUTHORIZED" };
      }

      const parsed = accountSchema.safeParse(input);
      if (!parsed.success) return { success: false, error: "BAD_REQUEST" };

      const member = await prisma.member.findFirst({
        where: { userId: session.user.id, tenantId: session.user.tenantId },
        select: { id: true },
      });
      if (!member) return { success: false, error: "MEMBER_NOT_FOUND" };

      await saveMemberAccount(member.id, parsed.data);
      return { success: true };
    } catch {
      return { success: false, error: "INTERNAL_ERROR" };
    }
  })();
}
