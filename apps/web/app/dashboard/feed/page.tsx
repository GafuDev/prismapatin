import React from "react";
import { prisma } from "@repo/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { getFeedPostsAction } from "../../actions/feed-actions";
import FeedCard, { type FeedPost } from "../../../components/feed/FeedCard";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  const result = await getFeedPostsAction();
  const posts: FeedPost[] = (result.data?.posts as unknown as FeedPost[]) || [];

  const currentMember = session?.user?.id
    ? await prisma.member.findFirst({
        where: { userId: session.user.id, tenantId: session.user.tenantId },
        select: { id: true }
      })
    : null;

  const canModerate = ["ADMIN", "COACH", "OWNER"].includes(session?.user?.role ?? "");

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="space-y-1">
        <h1 className="text-3xl font-black text-main-black tracking-tight">Muro de Logros</h1>
        <p className="text-sm font-medium text-main-gray">
          Celebremos los hitos, insignias y progreso de todas las deportistas del club.
        </p>
      </header>
      {posts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <span className="text-4xl">🌟</span>
          <h2 className="text-base font-bold text-main-black">¡Aún no hay publicaciones!</h2>
          <p className="text-xs text-main-gray max-w-sm mx-auto">
            A medida que las atletas completen niveles o desbloqueen insignias, sus logros aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {posts.map((post) => (
            <FeedCard
              key={post.id}
              post={post}
              currentMemberId={currentMember?.id}
              canModerate={canModerate}
            />
          ))}
        </div>
      )}
    </div>
  );
}