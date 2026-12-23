import * as React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { FileText, Plus } from "lucide-react";
import BlogList from "../../../components/blog/BlogList";

export const dynamic = "force-dynamic";

function BlogHeader() {
  return (
    <header className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Blog</h1>
        <p className="text-sm text-slate-500 mt-1">Noticias y novedades del club.</p>
      </div>
      <Link
        href="/dashboard/blog/new"
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white shrink-0"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <Plus className="w-4 h-4" />
        Nuevo post
      </Link>
    </header>
  );
}

function EmptyBlogState() {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center space-y-3">
      <FileText className="w-12 h-12 text-slate-300 mx-auto" />
      <p className="text-sm font-bold text-slate-500">Aún no hay publicaciones</p>
      <p className="text-xs text-slate-400 max-w-sm mx-auto">
        Crea el primer post para mantener a las familias informadas sobre novedades del club.
      </p>
      <Link
        href="/dashboard/blog/new"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white mt-2"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <Plus className="w-4 h-4" />
        Crear primer post
      </Link>
    </div>
  );
}

export default async function BlogDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  const role = session.user.role ?? "";
  if (!["OWNER", "ADMIN"].includes(role) && !session.user.isSuperAdmin) {
    redirect("/dashboard/profile");
  }

  const posts = await prisma.post.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      published: true,
      publishedAt: true,
      createdAt: true,
      coverColor: true,
      coverImage: true,
      author: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      <BlogHeader />
      {posts.length === 0 ? <EmptyBlogState /> : <BlogList posts={JSON.parse(JSON.stringify(posts))} />}
    </div>
  );
}
