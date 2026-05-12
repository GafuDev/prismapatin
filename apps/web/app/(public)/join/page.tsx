import React from "react";
import PageHero from "../../../components/layout/PageHero";
import ContactForm from "../../../components/ui/ContactForm";

export default function JoinPage() {
  return (
    <div className="pb-24">
      <PageHero 
        title="Únete al Club" 
        subtitle="Forma parte de la familia Prisma Patín y comienza tu viaje sobre ruedas."
        breadcrumb={[{ name: "Unirse", href: "/join" }]}
      />
      <section className="max-w-4xl mx-auto px-6 md:px-12 py-16">
        <div className="bg-white rounded-4xl p-8 md:p-12 shadow-xl border border-gray-50">
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
