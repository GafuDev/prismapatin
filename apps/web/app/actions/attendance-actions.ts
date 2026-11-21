/**
 * attendance-actions.ts — Server Actions para registro y consulta de asistencia.
 */
"use server";

import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { withActionLogging } from "@repo/logger/server";

function isStaffSession(session: Session | null): boolean {
  if (!session?.user?.tenantId) return false;
  return ["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "");
}

async function resolveCallerMemberId(session: Session): Promise<string | null> {
  const custom = (session.user as { memberId?: string }).memberId;
  if (custom) return custom;
  if (!prisma.member?.findFirst) return null;
  const member = await prisma.member.findFirst({
    where: { userId: session.user.id, tenantId: session.user.tenantId },
    select: { id: true },
  });
  return member?.id ?? null;
}

export async function markAttendanceAction(
  linkId: string,
  memberId: string,
  status: "PRESENT" | "ABSENT" | "JUSTIFIED"
) {
  return withActionLogging("markAttendanceAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return { success: false, error: "NO_TENANT" };
    if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED" };

    const link = await prisma.externalLink.findFirst({
      where: { id: linkId, tenantId: session.user.tenantId },
    });
    const member = await prisma.member.findFirst({
      where: { id: memberId, tenantId: session.user.tenantId },
    });
    if (!link || !member) return { success: false, error: "NOT_FOUND" };

    await prisma.attendance.upsert({
      where: { linkId_memberId: { linkId, memberId } },
      create: {
        tenantId: session.user.tenantId,
        linkId,
        memberId,
        status,
        markedVia: "COACH",
        markedBy: session.user.id,
      },
      update: {
        status,
        markedVia: "COACH",
        markedBy: session.user.id,
        markedAt: new Date(),
      },
    });
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard/links");
    revalidatePath("/dashboard/profile");
    return { success: true };
  })();
}

export async function markAttendanceBatchAction(
  linkId: string,
  records: Array<{ memberId: string; status: "PRESENT" | "ABSENT" | "JUSTIFIED" }>
) {
  return withActionLogging("markAttendanceBatchAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return { success: false, error: "NO_TENANT" };
    if (!isStaffSession(session)) return { success: false, error: "UNAUTHORIZED" };

    for (const item of records) {
      await markAttendanceAction(linkId, item.memberId, item.status);
    }
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard/links");
    revalidatePath("/dashboard/profile");
    return { success: true };
  })();
}

export async function selfCheckInAction(linkId: string) {
  return withActionLogging("selfCheckInAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return { success: false, error: "NO_TENANT" };

    const memberId = await resolveCallerMemberId(session);
    if (!memberId) return { success: false, error: "NO_MEMBER_PROFILE" };

    const existing = await prisma.attendance.findUnique({
      where: { linkId_memberId: { linkId, memberId } },
    });
    if (existing && existing.markedVia === "COACH") {
      return { success: false, error: "ALREADY_MARKED_BY_COACH" };
    }

    await prisma.attendance.upsert({
      where: { linkId_memberId: { linkId, memberId } },
      create: {
        tenantId: session.user.tenantId,
        linkId,
        memberId,
        status: "PRESENT",
        markedVia: "SELF",
        markedBy: session.user.id,
      },
      update: {
        status: "PRESENT",
        markedVia: "SELF",
        markedBy: session.user.id,
        markedAt: new Date(),
      },
    });
    revalidatePath("/dashboard/attendance");
    revalidatePath("/dashboard/links");
    revalidatePath("/dashboard/profile");
    return { success: true };
  })();
}

async function resolveAudienceMemberIds(link: {
  audiences: Array<{ memberId: string | null; groupId: string | null }>;
}, tenantId: string): Promise<string[]> {
  const isAll = link.audiences.some((a) => a.memberId === null && a.groupId === null);
  if (isAll || link.audiences.length === 0) {
    const allMembers = await prisma.member.findMany({
      where: { tenantId },
      select: { id: true },
    });
    return allMembers.map((m) => m.id);
  }
  const individualIds = link.audiences
    .map((a) => a.memberId)
    .filter((id): id is string => Boolean(id));
  const groupIds = link.audiences
    .map((a) => a.groupId)
    .filter((id): id is string => Boolean(id));
  const groupMembers = groupIds.length > 0
    ? await prisma.memberGroup.findMany({
        where: { groupId: { in: groupIds } },
        select: { memberId: true },
      })
    : [];
  return Array.from(new Set([...individualIds, ...groupMembers.map((gm) => gm.memberId)]));
}

export async function getAttendanceForLinkAction(linkId: string) {
  return withActionLogging("getAttendanceForLinkAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !isStaffSession(session)) return [];

    const link = await prisma.externalLink.findFirst({
      where: { id: linkId, tenantId: session.user.tenantId },
      include: { audiences: true, attendances: true },
    });
    if (!link) return [];

    const memberIds = await resolveAudienceMemberIds(link, session.user.tenantId);
    const members = await prisma.member.findMany({
      where: { id: { in: memberIds }, tenantId: session.user.tenantId },
      select: { id: true, firstName: true, lastName: true },
      orderBy: { lastName: "asc" },
    });

    const attMap = new Map(link.attendances.map((a) => [a.memberId, a.status]));
    return members.map((m) => ({
      memberId: m.id,
      memberName: `${m.firstName} ${m.lastName}`.trim(),
      status: attMap.get(m.id) ?? null,
    }));
  })();
}

export async function getMemberAttendancePercentageAction(memberId: string) {
  return withActionLogging("getMemberAttendancePercentageAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId) return { percentage: 0, present: 0, total: 0 };

    const callerMemberId = await resolveCallerMemberId(session);
    const isStaff = isStaffSession(session);
    if (!isStaff && callerMemberId !== memberId) {
      return { percentage: 0, present: 0, total: 0 };
    }

    const memberGroups = await prisma.memberGroup.findMany({
      where: { memberId },
      select: { groupId: true },
    });
    const gIds = memberGroups.map((g) => g.groupId);

    const assignedLinks = await prisma.externalLink.findMany({
      where: {
        tenantId: session.user.tenantId,
        isActive: true,
        audiences: {
          some: {
            OR: [
              { memberId },
              { groupId: { in: gIds } },
              { AND: [{ memberId: null }, { groupId: null }] },
            ],
          },
        },
      },
      select: { id: true },
    });

    const total = assignedLinks.length;
    if (total === 0) return { percentage: 0, present: 0, total: 0 };

    const linkIds = assignedLinks.map((l) => l.id);
    const presentCount = await prisma.attendance.count({
      where: { memberId, linkId: { in: linkIds }, status: "PRESENT" },
    });

    const calc = total > 0 ? Math.round((presentCount / total) * 100) : 0;
    const percentage = Number.isFinite(calc) ? calc : 0;
    return { percentage, present: presentCount, total };
  })();
}

export async function getClubAttendancePercentageAction() {
  return withActionLogging("getClubAttendancePercentageAction", async () => {
    const session = (await getServerSession(authOptions)) as Session | null;
    if (!session?.user?.tenantId || !isStaffSession(session)) {
      return { percentage: 0, totalPresent: 0, totalAudience: 0 };
    }

    const totalPresent = await prisma.attendance.count({
      where: { tenantId: session.user.tenantId, status: "PRESENT" },
    });
    const totalMembers = await prisma.member.count({
      where: { tenantId: session.user.tenantId },
    });
    const totalLinks = await prisma.externalLink.count({
      where: { tenantId: session.user.tenantId, isActive: true },
    });

    const denominator = totalMembers * totalLinks;
    const calc = denominator > 0 ? Math.round((totalPresent / denominator) * 100) : 0;
    const percentage = Number.isFinite(calc) ? calc : 0;
    return { percentage, totalPresent, totalAudience: denominator };
  })();
}
