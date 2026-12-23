"use client";

import * as React from "react";
import { useState, useEffect, useTransition } from "react";
import { EyeOff, Award } from "lucide-react";
import { toggleReactionAction } from "../../app/actions/feed-actions";
import { hidePostAction } from "../../app/actions/moderation-actions";
import { confirmWithInput } from "../../lib/confirm";
import { getBubbleAlignment } from "../../lib/feed-format";
import Avatar from "../ui/Avatar";

export interface FeedBubblePost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarUrl: string | null;
  authorFrameKey?: string | null;
  badgeName: string;
  title?: string | null;
  createdAt: string;
  reactions: Array<{ type: string; memberId: string }>;
}

export interface FeedBubbleProps {
  post: FeedBubblePost;
  isOwn: boolean;
  currentMemberId: string | null;
  canModerate: boolean;
  onRefresh: () => void;
}

const REACTION_ICONS: Record<string, string> = {
  APPLAUSE: "👏",
  HEART: "❤️",
  FIRE: "🔥",
};

function PostTime({ createdAt }: { createdAt: string }) {
  return (
    <time
      dateTime={createdAt}
      className="text-[10px] text-slate-400"
      suppressHydrationWarning
    >
      {new Date(createdAt).toLocaleTimeString("es-CL", {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </time>
  );
}

function FeedBubbleHeader({ post }: { post: FeedBubblePost }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <Avatar
        src={post.authorAvatarUrl}
        name={post.authorName}
        size="sm"
        frameKey={post.authorFrameKey}
      />
      <span className="text-xs font-bold text-slate-800 truncate">
        {post.authorName}
      </span>
      <div className="ml-auto">
        <PostTime createdAt={post.createdAt} />
      </div>
    </div>
  );
}

function ReactionButtons({
  reactions,
  currentMemberId,
  isPending,
  onReaction,
}: {
  reactions: Array<{ type: string; memberId: string }>;
  currentMemberId: string | null;
  isPending: boolean;
  onReaction: (type: string) => void;
}) {
  const myReaction = currentMemberId
    ? reactions.find((r) => r.memberId === currentMemberId)?.type ?? null
    : null;

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {(["APPLAUSE", "HEART", "FIRE"] as const).map((type) => {
        const active = myReaction === type;
        const count = reactions.filter((r) => r.type === type).length;
        const disabled = isPending || !currentMemberId;
        const title = !currentMemberId
          ? "Solo patinadoras pueden reaccionar"
          : active
            ? "Quitar reacción"
            : myReaction
              ? `Cambiar reacción a ${type}`
              : `Reaccionar con ${type}`;

        return (
          <button
            key={type}
            type="button"
            disabled={disabled}
            onClick={() => onReaction(type)}
            aria-label={`Reaccionar con ${type}`}
            aria-pressed={active}
            title={title}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition active:scale-95 disabled:opacity-50 min-h-[36px] ${
              active
                ? "bg-[var(--brand-primary,#F472B6)]/20 text-[var(--brand-primary,#F472B6)] font-bold border border-[var(--brand-primary,#F472B6)]/40 ring-1 ring-[var(--brand-primary,#F472B6)]/25"
                : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 border border-transparent"
            }`}
          >
            <span>{REACTION_ICONS[type]}</span>
            {count > 0 && <span>{count}</span>}
          </button>
        );
      })}
    </div>
  );
}

function applyOptimisticReaction(
  reactions: Array<{ type: string; memberId: string }>,
  memberId: string,
  type: string
): Array<{ type: string; memberId: string }> {
  const existing = reactions.find((r) => r.memberId === memberId);
  const withoutMine = reactions.filter((r) => r.memberId !== memberId);
  if (existing?.type === type) return withoutMine;
  return [...withoutMine, { memberId, type }];
}

export function FeedBubble({
  post,
  isOwn,
  currentMemberId,
  canModerate,
  onRefresh,
}: FeedBubbleProps) {
  const [isPending, startTransition] = useTransition();
  const [reactions, setReactions] = useState(post.reactions);
  const alignment = getBubbleAlignment(isOwn);

  useEffect(() => {
    setReactions(post.reactions);
  }, [post.reactions]);

  const handleReaction = (type: string) => {
    if (!currentMemberId) return;
    const prev = reactions;
    setReactions((curr) => applyOptimisticReaction(curr, currentMemberId, type));
    startTransition(async () => {
      const res = await toggleReactionAction(post.id, type);
      if (!res?.success) {
        setReactions(prev);
        return;
      }
      onRefresh();
    });
  };

  const handleModerate = async () => {
    const reason = await confirmWithInput({
      title: "Ocultar publicación",
      inputPlaceholder: "Razón para ocultar (mínimo 3 caracteres)...",
      minLength: 3,
    });
    if (!reason) return;

    startTransition(async () => {
      await hidePostAction(post.id, reason);
      onRefresh();
    });
  };

  return (
    <div className={alignment.wrapper}>
      <div className={`${alignment.bubble} p-3.5 shadow-xs transition-all`}>
        {!isOwn && <FeedBubbleHeader post={post} />}
        {isOwn && (
          <div className="flex justify-end mb-1">
            <PostTime createdAt={post.createdAt} />
          </div>
        )}
        <div className="flex items-center gap-2.5 py-1.5">
          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-600">
            <Award className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-900 leading-snug">
              {post.badgeName}
            </p>
            {post.title && post.title !== post.badgeName && (
              <p className="text-xs text-slate-500 truncate">{post.title}</p>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-slate-100/60">
          <ReactionButtons
            reactions={reactions}
            currentMemberId={currentMemberId}
            isPending={isPending}
            onReaction={handleReaction}
          />
          {canModerate && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleModerate}
              aria-label="Moderar publicación"
              title="Moderar publicación"
              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
