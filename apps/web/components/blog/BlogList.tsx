"use client";

import * as React from "react";
import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Edit2, Trash2, Eye, EyeOff, ExternalLink } from "lucide-react";
import { togglePublishAction, deletePostAction } from "../../app/actions/blog-actions";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";

export interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  coverColor: string | null;
  coverImage?: string | null;
  author: { name: string };
}

function PostCover({ color, image, title }: { color: string | null; image?: string | null; title: string }) {
  if (image) {
    return <img src={image} alt={title} className="w-full h-32 object-cover" />;
  }
  const bg = color
    ? `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`
    : `linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-secondary) 100%)`;
  return <div className="h-24" style={{ background: bg }} />;
}

function PostStatusBadge({ published }: { published: boolean }) {
  if (published) {
    return (
      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">
        Publicado
      </span>
    );
  }
  return (
    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
      Borrador
    </span>
  );
}

function PostCardFooter({
  post,
  isPending,
  onToggle,
  onDelete,
}: {
  post: BlogPostItem;
  isPending: boolean;
  onToggle: (id: string, published: boolean) => void;
  onDelete: (id: string, title: string) => void;
}) {
  return (
    <footer className="flex border-t border-slate-100">
      <button
        type="button"
        onClick={() => onToggle(post.id, post.published)}
        disabled={isPending}
        className="flex-1 flex items-center justify-center gap-1 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
      >
        {post.published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        {post.published ? "Despublicar" : "Publicar"}
      </button>
      <Link
        href={`/dashboard/blog/${post.id}`}
        className="flex-1 flex items-center justify-center gap-1 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 border-l border-slate-100"
      >
        <Edit2 className="w-3.5 h-3.5" />
        Editar
      </Link>
      {post.published && (
        <Link
          href={`/blog/${post.slug}`}
          target="_blank"
          className="flex-1 flex items-center justify-center gap-1 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 border-l border-slate-100"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Ver
        </Link>
      )}
      <button
        type="button"
        onClick={() => onDelete(post.id, post.title)}
        disabled={isPending}
        className="px-3 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50 border-l border-slate-100 cursor-pointer"
        aria-label="Eliminar post"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </footer>
  );
}

function PostCard({
  post,
  isPending,
  onToggle,
  onDelete,
}: {
  post: BlogPostItem;
  isPending: boolean;
  onToggle: (id: string, published: boolean) => void;
  onDelete: (id: string, title: string) => void;
}) {
  return (
    <article className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      <PostCover color={post.coverColor} image={post.coverImage} title={post.title} />
      <div className="p-5 flex-1 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <PostStatusBadge published={post.published} />
        </div>
        <h3 className="text-base font-black text-slate-800 line-clamp-2">{post.title}</h3>
        {post.excerpt && <p className="text-xs text-slate-500 line-clamp-2">{post.excerpt}</p>}
        <p className="text-[10px] text-slate-400 mt-auto pt-2">
          {new Date(post.createdAt).toLocaleDateString("es-CL")} · {post.author.name}
        </p>
      </div>
      <PostCardFooter post={post} isPending={isPending} onToggle={onToggle} onDelete={onDelete} />
    </article>
  );
}

export default function BlogList({ posts }: { posts: BlogPostItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleToggle = (postId: string) => {
    startTransition(async () => {
      const result = await togglePublishAction(postId);
      if (result.success) {
        toastSuccess(result.published ? "Post publicado" : "Post despublicado");
        router.refresh();
      } else {
        toastError("Error al cambiar estado");
      }
    });
  };

  const handleDelete = async (postId: string, title: string) => {
    const ok = await confirmDanger({
      title: "¿Eliminar este post?",
      text: `"${title}" se eliminará permanentemente.`,
    });
    if (!ok) return;
    startTransition(async () => {
      const result = await deletePostAction(postId);
      if (result.success) {
        toastSuccess("Post eliminado");
        router.refresh();
      } else {
        toastError("Error al eliminar");
      }
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          isPending={isPending}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
