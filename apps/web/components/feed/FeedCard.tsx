"use client";

import * as React from "react";
import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EyeOff } from "lucide-react";
import { toggleReactionAction } from "../../app/actions/feed-actions";
import { hidePostAction } from "../../app/actions/moderation-actions";
import { confirmWithInput } from "../../lib/confirm";
import Avatar from "../ui/Avatar";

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
    avatarUrl?: string | null;
    equippedFrame?: { styleKey: string } | null;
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
  FIRE: "🔥",
};

export default function FeedCard({ post, currentMemberId, canModerate }: FeedCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [reactions, setReactions] = useState(post.reactions);

  useEffect(() => {
    setReactions(post.reactions);
  }, [post.reactions]);

  const handleHide = async () => {
    const reason = await confirmWithInput({
      title: "Ocultar publicación",
      inputPlaceholder: "Razón para ocultar (mínimo 3 caracteres)...",
      minLength: 3,
    });
    if (!reason) return;

    startTransition(async () => {
      await hidePostAction(post.id, reason);
      router.refresh();
    });
  };

  const handleReaction = (type: string) => {
    if (!currentMemberId) return;
    const prev = reactions;
    setReactions((curr) => {
      const existing = curr.find((r) => r.memberId === currentMemberId);
      const withoutMine = curr.filter((r) => r.memberId !== currentMemberId);
      if (existing?.type === type) return withoutMine;
      return [...withoutMine, { id: "optimistic", memberId: currentMemberId, type }];
    });
    startTransition(async () => {
      const res = await toggleReactionAction(post.id, type);
      if (!res?.success) {
        setReactions(prev);
        return;
      }
      router.refresh();
    });
  };

  const myReaction = currentMemberId
    ? reactions.find((r) => r.memberId === currentMemberId)?.type ?? null
    : null;

  const getCount = (type: string) =>
    reactions.filter((r) => r.type === type).length;

  const hasReacted = (type: string) => myReaction === type;

  return (
    <article className="p-6 bg-white rounded-3xl border border-pink-50 shadow-sm hover:shadow-md transition-all space-y-4">
      <header className="flex items-center gap-3">
        <span className="text-3xl p-3 bg-pink-50/50 rounded-2xl" role="img" aria-label={post.title}>
          {post.icon}
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-main-black text-sm md:text-base truncate">{post.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Avatar
              src={post.member.avatarUrl}
              name={`${post.member.firstName} ${post.member.lastName}`}
              size="sm"
            />
            <p className="text-xs text-main-gray font-medium truncate">
              {post.member.firstName} {post.member.lastName}
            </p>
          </div>
        </div>
        {canModerate && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleHide}
            aria-label="Ocultar publicación"
            className="ml-auto p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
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
          const isDisabled = isPending || !currentMemberId;
          const tooltip = !currentMemberId
            ? "Solo deportistas pueden reaccionar"
            : active
              ? "Quitar reacción"
              : myReaction
                ? `Cambiar reacción a ${type}`
                : `Reaccionar con ${type}`;

          return (
            <button
              key={type}
              type="button"
              disabled={isDisabled}
              onClick={() => handleReaction(type)}
              aria-label={`Reaccionar con ${type}`}
              aria-pressed={active}
              title={tooltip}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-transform active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed min-h-[44px] ${
                active
                  ? "bg-[var(--brand-primary)]/10 text-brand-primary border border-brand-primary/20"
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
