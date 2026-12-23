import * as React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@repo/db";
import PageHero from "../../../../components/layout/PageHero";

export const dynamic = "force-dynamic";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({
    where: { slug, published: true },
    include: {
      author: { select: { name: true } },
      tenant: { select: { name: true } },
    },
  });

  if (!post) notFound();

  return (
    <div className="pb-24">
      <PageHero
        title={post.title}
        subtitle={`${new Date(post.publishedAt ?? post.createdAt).toLocaleDateString("es-CL")} · ${post.author.name}`}
        breadcrumb={[
          { name: "Blog", href: "/blog" },
          { name: post.title, href: `/blog/${slug}` },
        ]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16">
        <article className="bg-white rounded-4xl p-8 md:p-12 shadow-xl border border-gray-50 space-y-6">
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full max-h-80 object-cover rounded-3xl"
            />
          ) : (
            post.coverColor && (
              <div
                className="h-32 rounded-3xl"
                style={{
                  background: `linear-gradient(135deg, ${post.coverColor} 0%, ${post.coverColor}dd 100%)`,
                }}
              />
            )
          )}
          {post.excerpt && (
            <p className="text-lg font-semibold text-slate-700 leading-relaxed border-l-4 border-primary pl-4">
              {post.excerpt}
            </p>
          )}
          <div className="text-slate-600 text-base leading-relaxed whitespace-pre-wrap font-sans">
            {post.content}
          </div>
        </article>
      </section>
    </div>
  );
}
