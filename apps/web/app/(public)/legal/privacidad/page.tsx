import React from "react";
import PageHero from "../../../../components/layout/PageHero";

export default function PrivacidadPage() {
  return (
    <div className="pb-24">
      <PageHero 
        title="Política de Privacidad" 
        breadcrumb={[{ name: "Legal", href: "/legal" }, { name: "Privacidad", href: "/legal/privacidad" }]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16">
        <div className="prose prose-slate max-w-none bg-white p-12 rounded-4xl shadow-xl border border-gray-50">
          <p className="text-main-gray">Tu privacidad es importante para nosotros. Aquí explicamos cómo protegemos tus datos.</p>
        </div>
      </section>
    </div>
  );
}
