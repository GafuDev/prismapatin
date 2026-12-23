import * as React from "react";
import { prisma } from "@repo/db";
import PageHero from "../../../components/layout/PageHero";
import CardBlog from "../../../components/ui/CardBlog";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const prismaTenant = await prisma.tenant.findUnique({ where: { slug: "prisma" } });
  const posts = prismaTenant
    ? await prisma.post.findMany({
        where: { tenantId: prismaTenant.id, published: true },
        orderBy: { publishedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverColor: true,
          coverImage: true,
          publishedAt: true,
          createdAt: true,
          author: { select: { name: true } },
        },
      })
    : await prisma.post.findMany({
        where: { published: true },
        orderBy: { publishedAt: "desc" },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverColor: true,
          coverImage: true,
          publishedAt: true,
          createdAt: true,
          author: { select: { name: true } },
        },
      });

  return (
    <div className="pb-24">
      <PageHero
        title="Nuestro Blog"
        subtitle="Noticias, consejos técnicos e historias inspiradoras del mundo del patinaje artístico."
        breadcrumb={[{ name: "Blog", href: "/blog" }]}
      />

      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        {posts.length === 0 ? (
          <div className="bg-white rounded-4xl p-12 text-center border border-gray-100 space-y-3">
            <h3 className="text-xl font-bold text-main-black">Pronto publicaremos noticias</h3>
            <p className="text-main-gray max-w-lg mx-auto text-sm">
              Estamos preparando artículos técnicos y entrevistas exclusivas para nuestra comunidad.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            {posts.map((post) => (
              <CardBlog
                key={post.id}
                slug={post.slug}
                date={new Date(post.publishedAt ?? post.createdAt).toLocaleDateString("es-CL", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
                title={post.title}
                description={post.excerpt ?? "Noticias del club de patinaje."}
                image="from-pink-400 to-rose-500"
                imageUrl={post.coverImage}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
