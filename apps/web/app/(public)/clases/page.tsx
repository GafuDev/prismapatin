import React from "react";
import PageHero from "../../../components/layout/PageHero";
import Link from "next/link";

export default function ClasesPage() {
  const niveles = [
    {
      title: "Iniciación",
      desc: "Para quienes dan sus primeros pasos sobre ruedas. Foco en equilibrio y confianza.",
      price: "$35.000",
      features: ["2 clases semanales", "Préstamo de patines", "Evaluación mensual"],
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      title: "Intermedio",
      desc: "Desarrollo de técnica, giros básicos y primeras coreografías artísticas.",
      price: "$45.000",
      features: ["3 clases semanales", "Técnica de saltos", "Coreografía base"],
      color: "bg-purple-50 text-purple-600 border-purple-100",
      highlight: true,
    },
    {
      title: "Avanzado",
      desc: "Preparación para alta competencia y perfeccionamiento de elementos complejos.",
      price: "$60.000",
      features: ["Clases diarias", "Preparación física", "Seguimiento personalizado"],
      color: "bg-pink-50 text-pink-600 border-pink-100",
    },
  ];

  return (
    <div className="pb-24">
      <PageHero 
        title="Nuestras Clases" 
        subtitle="Encuentra el nivel perfecto para tu desarrollo artístico y deportivo."
        breadcrumb={[{ name: "Clases", href: "/clases" }]}
      />
      
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid md:grid-cols-3 gap-8">
        {niveles.map((nivel) => (
          <div 
            key={nivel.title} 
            className={`relative p-10 rounded-4xl border flex flex-col h-full transition-all duration-300 hover:shadow-2xl ${
              nivel.highlight ? "border-primary shadow-xl shadow-primary/10 ring-4 ring-primary/5" : "border-gray-100 bg-white"
            }`}
          >
            {nivel.highlight && (
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
                Más popular
              </span>
            )}
            
            <div className="space-y-4 mb-8">
              <h3 className="text-2xl font-black text-main-black">{nivel.title}</h3>
              <p className="text-main-gray text-sm leading-relaxed">{nivel.desc}</p>
            </div>

            <div className="mb-8">
              <span className="text-4xl font-black text-main-black">{nivel.price}</span>
              <span className="text-main-gray text-sm font-medium ml-2">/ mes</span>
            </div>

            <ul className="space-y-4 mb-10 flex-grow">
              {nivel.features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-main-gray font-medium">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>

            <Link
              href="/contacto"
              className={`w-full py-4 rounded-2xl font-bold text-center transition-all ${
                nivel.highlight 
                  ? "bg-primary text-white shadow-lg shadow-primary/20 hover:scale-[1.02]" 
                  : "bg-gray-50 text-main-black hover:bg-gray-100"
              }`}
            >
              Consultar cupos
            </Link>
          </div>
        ))}
      </section>

      {/* Info Adicional */}
      <section className="max-w-4xl mx-auto px-6 md:px-12 mt-12">
        <div className="bg-slate-900 rounded-[2.5rem] p-10 md:p-12 text-white flex flex-col md:flex-row items-center gap-8">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center shrink-0">
             <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
          </div>
          <div className="space-y-2 text-center md:text-left">
            <h4 className="text-xl font-bold">Clase de prueba gratuita</h4>
            <p className="text-slate-400 text-sm">¿No sabes por dónde empezar? Ven a una clase de evaluación sin costo y descubre tu nivel.</p>
          </div>
          <Link href="/contacto" className="bg-white text-slate-900 px-8 py-3 rounded-xl font-bold hover:bg-primary hover:text-white transition-all shrink-0">
            Agendar
          </Link>
        </div>
      </section>
    </div>
  );
}
