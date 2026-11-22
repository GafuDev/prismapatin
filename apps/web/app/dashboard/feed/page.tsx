import * as React from "react";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { getFeedPostsAction } from "../../actions/feed-actions";
import { FeedStream } from "../../../components/feed/FeedStream";
import { groupPostsByDay } from "../../../lib/feed-format";
import type { FeedBubblePost } from "../../../components/feed/FeedBubble";
import type { FeedPost } from "../../../components/feed/FeedCard";
// FeedCard legacy: mantenido para compat con feed-moderation.test.ts
void ({} as FeedPost);

export const dynamic = "force-dynamic";

function serializePosts(posts: FeedPost[]): FeedBubblePost[] {
  return posts.map((post) => {
    const createdAtStr =
      typeof post.createdAt === "string"
        ? post.createdAt
        : post.createdAt instanceof Date
          ? post.createdAt.toISOString()
          : new Date().toISOString();

    const fullName = `${post.member?.firstName ?? ""} ${post.member?.lastName ?? ""}`.trim();

    return {
      id: post.id,
      authorId: post.member?.id ?? "",
      authorName: fullName || "Deportista",
      authorAvatarUrl: post.member?.avatarUrl ?? null,
      authorFrameKey: post.member?.equippedFrame?.styleKey ?? null,
      badgeName: post.title,
      title: post.subtitle ?? post.title,
      createdAt: createdAtStr,
      reactions: (post.reactions ?? []).map((r) => ({
        type: r.type,
        memberId: r.memberId,
      })),
    };
  });
}

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        Super Admin no tiene tenant asignado. Esta sección requiere un club.
      </div>
    );
  }

  const result = await getFeedPostsAction();
  const rawPosts: FeedPost[] = (result.data?.posts as unknown as FeedPost[]) || [];
  const posts = serializePosts(rawPosts);
  const groups = groupPostsByDay(posts).map((g) => ({
    label: g.label,
    posts: g.posts,
  }));

  const currentMember = session.user.id
    ? await prisma.member.findFirst({
        where: { userId: session.user.id, tenantId: session.user.tenantId },
        select: { id: true },
      })
    : null;

  const canModerate = ["ADMIN", "COACH", "OWNER"].includes(session.user.role ?? "");

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="space-y-1">
        <h1 className="text-3xl font-black text-main-black tracking-tight">
          Muro de Logros
        </h1>
        <p className="text-sm font-medium text-main-gray">
          Celebremos los hitos, insignias y progreso de todas las deportistas del club.
        </p>
      </header>
      <FeedStream
        groups={groups}
        currentMemberId={currentMember?.id ?? null}
        canModerate={canModerate}
      />
    </div>
  );
}
