import React from "react";
import PageHero from "../../../components/layout/PageHero";

export default function InfoPage() {
  return (
    <div className="pb-24">
      <PageHero
        title="Información"
        subtitle="Todo lo que necesitas saber sobre Prisma Patín, nuestras instalaciones y metodología."
        breadcrumb={[{ name: "Información", href: "/info" }]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16 text-center">
        <div className="bg-white rounded-4xl p-12 shadow-xl border border-gray-50 space-y-6">
          <h2 className="text-2xl font-bold text-main-black">Preguntas Frecuentes</h2>
          <p className="text-main-gray">
            Estamos preparando una sección detallada con toda la información relevante para nuevas
            patinadoras y sus familias.
          </p>
        </div>
      </section>
    </div>
  );
}
