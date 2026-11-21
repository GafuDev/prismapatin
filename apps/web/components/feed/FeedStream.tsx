"use client";

import * as React from "react";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FeedBubble, type FeedBubblePost } from "./FeedBubble";

export type FeedGroupData = {
  label: string;
  posts: FeedBubblePost[];
};

interface FeedStreamProps {
  groups: FeedGroupData[];
  currentMemberId: string | null;
  canModerate: boolean;
}

export function FeedStream({ groups, currentMemberId, canModerate }: FeedStreamProps) {
  const router = useRouter();
  const bottomRef = useRef<HTMLDivElement>(null);
  const totalPosts = groups.reduce((sum, g) => sum + g.posts.length, 0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);

  if (totalPosts === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-8 text-center text-sm text-slate-500">
        Aún no hay logros publicados. ¡Sé la primera en aparecer aquí!
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      {groups.map((group) => (
        <section key={group.label} className="flex flex-col gap-3">
          <div className="sticky top-0 z-10 flex justify-center py-1">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
              {group.label}
            </span>
          </div>
          {group.posts.map((p) => (
            <FeedBubble
              key={p.id}
              post={p}
              isOwn={p.authorId === currentMemberId}
              currentMemberId={currentMemberId}
              canModerate={canModerate}
              onRefresh={() => router.refresh()}
            />
          ))}
        </section>
      ))}
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}
