import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { z } from "zod";

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

type SubscribeBody = z.infer<typeof subscribeSchema>;

async function saveSubscription(
  memberId: string,
  tenantId: string,
  data: SubscribeBody,
  userAgent: string | null
) {
  return prisma.pushSubscription.upsert({
    where: { endpoint: data.endpoint },
    update: { p256dh: data.keys.p256dh, auth: data.keys.auth, userAgent },
    create: {
      memberId,
      tenantId,
      endpoint: data.endpoint,
      p256dh: data.keys.p256dh,
      auth: data.keys.auth,
      userAgent,
    },
  });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "BAD_REQUEST" }, { status: 400 });
    }

    const member = await prisma.member.findFirst({
      where: { userId: session.user.id, tenantId: session.user.tenantId },
      select: { id: true },
    });
    if (!member) {
      return NextResponse.json({ error: "MEMBER_NOT_FOUND" }, { status: 404 });
    }

    const userAgent = req.headers.get("user-agent") ?? null;
    await saveSubscription(member.id, session.user.tenantId, parsed.data, userAgent);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
