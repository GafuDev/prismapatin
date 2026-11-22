import * as React from "react";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { getMemberStreak } from "../../../../services/gamification/streak-service";
import MemberFichaView from "./MemberFichaView";
import type { Role } from "@repo/types";

export const dynamic = "force-dynamic";

interface MemberPageProps {
  params: Promise<{ id: string }>;
}

export default async function MemberPage({ params }: MemberPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.tenantId) {
    redirect(`/auth/login?callbackUrl=/dashboard/members/${id}`);
  }

  const member = await prisma.member.findFirst({
    where: { id, tenantId: session.user.tenantId },
    include: {
      user: { select: { email: true } },
      badges: {
        include: { badge: true },
        orderBy: { awardedAt: "desc" }
      },
      titles: { include: { title: true } },
      equippedFrame: { select: { styleKey: true } },
      progress: {
        include: { skill: true },
        orderBy: { updatedAt: "desc" }
      }
    }
  });

  if (!member) {
    notFound();
  }

  // Guard: MEMBER solo puede ver su propia ficha
  if (session.user.role === "MEMBER" && member.userId !== session.user.id) {
    redirect("/dashboard/profile");
  }

  const pointLogs = await prisma.pointLog.findMany({
    where: { memberId: member.id, tenantId: session.user.tenantId },
    orderBy: { createdAt: "desc" },
    take: 20
  });

  const totalScoreAgg = await prisma.pointLog.aggregate({
    where: { memberId: member.id, tenantId: session.user.tenantId },
    _sum: { points: true }
  });

  const currentStreak = await getMemberStreak(member.id, session.user.tenantId);

  return (
    <MemberFichaView
      member={{
        ...member,
        pointLogs: pointLogs.map((p) => ({
          id: p.id,
          points: p.points,
          reason: p.reason,
          createdAt: p.createdAt,
          coach: null
        }))
      }}
      currentUserRole={(session.user.role as Role) || "MEMBER"}
      totalScore={totalScoreAgg._sum.points ?? 0}
      currentStreak={currentStreak}
    />
  );
}

