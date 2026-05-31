import React from "react";
import PageHero from "../../../../components/layout/PageHero";

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  return (
    <div className="pb-24">
      <PageHero
        title="Artículo de Blog"
        subtitle={`Leyendo: ${slug.replace(/-/g, " ")}`}
        breadcrumb={[
          { name: "Blog", href: "/blog" },
          { name: "Artículo", href: `/blog/${slug}` }
        ]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16">
        <div className="bg-white rounded-4xl p-12 shadow-xl border border-gray-50 space-y-8">
          <div className="h-64 bg-gray-100 rounded-3xl animate-pulse" />
          <p className="text-main-gray text-lg leading-relaxed">
            Estamos preparando el contenido completo de este artículo. Muy pronto podrás leer todos
            los detalles sobre esta historia de patinaje.
          </p>
        </div>
      </section>
    </div>
  );
}
