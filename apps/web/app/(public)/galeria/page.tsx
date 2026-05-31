import React from "react";
import PageHero from "../../../components/layout/PageHero";

export default function GaleriaPage() {
  const items = [
    {
      title: "Gala de Invierno 2024",
      category: "Eventos",
      span: "md:col-span-2 md:row-span-2",
      color: "from-primary to-secondary"
    },
    { title: "Entrenamiento Matutino", category: "Clases", color: "from-secondary to-accent" },
    { title: "Competencia Nacional", category: "Torneos", color: "from-accent to-primary" },
    { title: "Práctica de Saltos", category: "Técnica", color: "from-pink-300 to-primary" },
    { title: "Nuestras Patinadoras", category: "Comunidad", color: "from-purple-300 to-secondary" },
    {
      title: "Show de Fin de Año",
      category: "Eventos",
      span: "md:col-span-2",
      color: "from-primary to-pink-500"
    }
  ];

  return (
    <div className="pb-24">
      <PageHero
        title="Galería"
        subtitle="Un recorrido visual por los momentos más memorables de nuestro club."
        breadcrumb={[{ name: "Galería", href: "/galeria" }]}
      />

      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
          {items.map((item) => (
            <div
              key={item.title}
              className={`group relative rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-700 ${item.span || ""}`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-80 group-hover:scale-110 transition-transform duration-1000`}
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />

              <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] mb-2 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                  {item.category}
                </span>
                <h3 className="text-xl md:text-2xl font-black leading-tight translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-75">
                  {item.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label={`Ver ${item.title}`}
                title="ver"
                className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 hover:bg-white hover:text-primary"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-main-gray font-medium mb-8">
            Síguenos en Instagram para ver más contenido diario
          </p>
          <a
            href="https://instagram.com/prismapatin"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-white border-2 border-primary text-primary px-10 py-4 rounded-full font-black hover:bg-primary hover:text-white transition-all shadow-xl shadow-primary/5"
          >
            @prismapatin
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
}
