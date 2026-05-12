import React from "react";
import PageHero from "../../../../components/layout/PageHero";

export default function TerminosPage() {
  return (
    <div className="pb-24">
      <PageHero 
        title="Términos y Condiciones" 
        breadcrumb={[{ name: "Legal", href: "/legal" }, { name: "Términos", href: "/legal/terminos" }]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16">
        <div className="prose prose-slate max-w-none bg-white p-12 rounded-4xl shadow-xl border border-gray-50">
          <p className="text-main-gray">Este documento detalla las normas y regulaciones para el uso de la plataforma Prisma Patín.</p>
        </div>
      </section>
    </div>
  );
}
