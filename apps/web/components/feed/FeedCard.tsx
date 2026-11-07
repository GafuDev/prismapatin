"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleReactionAction } from "../../app/actions/feed-actions";
import { hidePostAction } from "../../app/actions/moderation-actions";
import { EyeOff } from "lucide-react";

export interface FeedReaction {
  id: string;
  type: string;
  memberId: string;
}

export interface FeedPost {
  id: string;
  type: string;
  title: string;
  subtitle?: string | null;
  icon: string;
  createdAt: Date | string;
  member: {
    id: string;
    firstName: string;
    lastName: string;
  };
  reactions: FeedReaction[];
}

interface FeedCardProps {
  post: FeedPost;
  currentMemberId?: string;
  canModerate?: boolean;
}

const REACTION_ICONS: Record<string, string> = {
  APPLAUSE: "👏",
  HEART: "💜",
  FIRE: "🔥"
};

export default function FeedCard({ post, currentMemberId, canModerate }: FeedCardProps) {
  const router = useRouter();   
  const [isPending, startTransition] = useTransition();

 const handleHide = () => {
    const reason = window.prompt("Razón para ocultar la publicación:");
    if (reason === null) return;               // <-- Cancelación no debe ocultar
    if (reason.trim().length < 3) {
      window.alert("La razón debe tener al menos 3 caracteres.");
      return;
    }
    startTransition(async () => {
      await hidePostAction(post.id, reason.trim());
      router.refresh();
    });
  };

  const handleReaction = (type: string) => {
    startTransition(async () => {
      await toggleReactionAction(post.id, type);
      router.refresh();
    });
  };

  const getCount = (type: string) =>
    post.reactions.filter((r) => r.type === type).length;

  const hasReacted = (type: string) =>
    post.reactions.some((r) => r.type === type && r.memberId === currentMemberId);

  return (
    <article className="p-6 bg-white rounded-3xl border border-pink-50 shadow-sm hover:shadow-md transition-all space-y-4">
      <header className="flex items-center gap-3">
        <span className="text-3xl p-3 bg-pink-50/50 rounded-2xl" role="img" aria-label={post.title}>
          {post.icon}
        </span>
        <div>
          <h3 className="font-bold text-main-black text-sm md:text-base">{post.title}</h3>
          <p className="text-xs text-main-gray font-medium">
            {post.member.firstName} {post.member.lastName}
          </p>
        </div>
        {canModerate && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleHide}
            aria-label="Ocultar publicación"
            className="ml-auto p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
            title="Ocultar publicación (moderación)"
          >
            <EyeOff className="w-4 h-4" />
          </button>
        )}
      </header>

      {post.subtitle && (
        <p className="text-xs md:text-sm text-slate-600 pl-1">{post.subtitle}</p>
      )}

      <footer className="flex items-center gap-2 pt-2 border-t border-slate-50">
        {(["APPLAUSE", "HEART", "FIRE"] as const).map((type) => {
          const active = hasReacted(type);
          const count = getCount(type);
          return (
            <button
              key={type}
              type="button"
              disabled={isPending}
              onClick={() => handleReaction(type)}
              aria-label={`Reaccionar con ${type}`}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-transform active:scale-95 disabled:opacity-50 ${
                active
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100"
              }`}
            >
              <span>{REACTION_ICONS[type]}</span>
              {count > 0 && <span>{count}</span>}
            </button>
          );
        })}
      </footer>
    </article>
  );
}

