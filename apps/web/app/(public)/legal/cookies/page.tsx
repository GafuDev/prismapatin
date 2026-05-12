import React from "react";
import PageHero from "../../../../components/layout/PageHero";

export default function CookiesPage() {
  return (
    <div className="pb-24">
      <PageHero 
        title="Política de Cookies" 
        breadcrumb={[{ name: "Legal", href: "/legal" }, { name: "Cookies", href: "/legal/cookies" }]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16">
        <div className="prose prose-slate max-w-none bg-white p-12 rounded-4xl shadow-xl border border-gray-50">
          <p className="text-main-gray">Información sobre el uso de cookies en nuestro sitio web.</p>
        </div>
      </section>
    </div>
  );
}
