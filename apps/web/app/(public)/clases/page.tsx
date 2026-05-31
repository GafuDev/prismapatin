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
      color: "bg-pink-50 text-primary border-pink-100"
    },
    {
      title: "Intermedio",
      desc: "Desarrollo de técnica, giros básicos y primeras coreografías artísticas.",
      price: "$45.000",
      features: ["3 clases semanales", "Técnica de saltos", "Coreografía base"],
      color: "bg-purple-50 text-secondary border-purple-100",
      highlight: true
    },
    {
      title: "Avanzado",
      desc: "Preparación para alta competencia y perfeccionamiento de elementos complejos.",
      price: "$60.000",
      features: ["Clases diarias", "Preparación física", "Seguimiento personalizado"],
      color: "bg-blue-50 text-accent border-blue-100"
    }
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
              nivel.highlight
                ? "border-primary shadow-xl shadow-primary/10 ring-4 ring-primary/5"
                : "border-gray-100 bg-white"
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
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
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
      <section className="max-w-5xl mx-auto px-6 md:px-12 mt-16">
        <div
          className="
    relative
    overflow-hidden
    flex
    flex-col
    md:flex-row
    items-center
    gap-8
    rounded-[3rem]
    p-8
    md:p-12

    bg-gradient-to-r
    from-primary
    via-[#F57BC0]
    to-secondary

    shadow-[0_25px_80px_rgba(244,114,182,0.25)]
    "
        >
          {/* Glow */}
          <div className="absolute -top-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl" />

          {/* Icono */}
          <div
            className="
      relative z-10
      w-20 h-20
      rounded-[2rem]
      bg-white/15
      backdrop-blur-xl
      flex items-center justify-center
      border border-white/20
      shrink-0
      "
          >
            <svg
              className="w-10 h-10 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          {/* Texto */}
          <div className="relative z-10 flex-1">
            <h4 className="text-2xl font-black text-white mb-2">Clase de prueba gratuita</h4>

            <p className="text-black/80 text-base leading-relaxed max-w-xl">
              ¿No sabes por dónde empezar? Ven a una clase de evaluación sin costo y descubre tu
              nivel junto a nuestros entrenadores.
            </p>
          </div>

          {/* Botón */}
          <Link
            href="/contacto"
            className="
      relative z-10
      bg-white
      text-[#F472B6]
      px-8
      py-4
      rounded-2xl
      font-black
      shadow-xl
      hover:scale-105
      hover:shadow-2xl
      transition-all
      shrink-0
      "
          >
            <span
              className="
    bg-gradient-to-r
    from-[#F472B6]
    via-[#C084FC]
    to-[#60A5FA]
    bg-clip-text
    text-transparent
    drop-shadow-[0_2px_12px_rgba(244,114,182,0.35)]
  "
            >
              Agendar clase
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
