import React from "react";
import PageHero from "../../../components/layout/PageHero";

export default function NosotrosPage() {
  const valores = [
    { title: "Pasión", desc: "Ponemos el corazón en cada giro y cada rutina.", icon: "♥" },
    { title: "Disciplina", desc: "El esfuerzo constante es el camino a la excelencia.", icon: "★" },
    {
      title: "Comunidad",
      desc: "Somos una familia que se apoya en cada caída y éxito.",
      icon: "👥"
    },
    { title: "Alegría", desc: "Patinar es nuestra forma de celebrar la vida.", icon: "☀" }
  ];

  return (
    <div className="pb-24">
      <PageHero
        title="Nuestra Historia"
        subtitle="Desde nuestros primeros pasos en la pista, hemos buscado inspirar a través del arte y el deporte."
        breadcrumb={[{ name: "Nosotros", href: "/nosotros" }]}
      />

      {/* Sección Misión/Visión */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-block px-4 py-2 bg-pink-50 rounded-full text-primary font-bold text-xs uppercase tracking-widest">
            Misión
          </div>
          <h2 className="text-4xl font-black text-main-black leading-tight">
            Formar atletas con alma de artistas
          </h2>
          <p className="text-main-gray text-lg leading-relaxed">
            Nuestra misión es proporcionar un entorno seguro, profesional y motivador donde niños y
            adultos puedan desarrollar sus habilidades técnicas y expresivas sobre patines.
          </p>
          <div className="flex items-center gap-4 pt-4">
            <div className="w-12 h-[2px] bg-primary/30" />
            <span className="text-primary font-bold text-sm italic">Fundado en 2018</span>
          </div>
        </div>
        <div className="relative aspect-video rounded-4xl bg-gray-100 overflow-hidden shadow-2xl border border-white">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-secondary/10 flex items-center justify-center">
            <span className="text-primary/20 font-black text-5xl">HISTORIA</span>
          </div>
        </div>
      </section>

      {/* Sección Valores */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center space-y-16">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-5xl font-black text-main-black">Lo que nos mueve</h2>
            <p className="text-main-gray max-w-xl mx-auto font-medium">
              Estos son los pilares que sostienen cada entrenamiento y cada competencia en Prisma
              Patín.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {valores.map((valor) => (
              <div
                key={valor.title}
                className="bg-white p-8 rounded-4xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              >
                <div className="text-4xl mb-6">{valor.icon}</div>
                <h4 className="text-xl font-bold text-main-black mb-3">{valor.title}</h4>
                <p className="text-main-gray text-sm leading-relaxed">{valor.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
