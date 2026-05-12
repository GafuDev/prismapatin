import React from "react";
import PageHero from "../../../components/layout/PageHero";
import CardBlog from "../../../components/ui/CardBlog";

export default function BlogPage() {
  return (
    <div className="pb-24">
      <PageHero 
        title="Nuestro Blog" 
        subtitle="Noticias, consejos técnicos e historias inspiradoras del mundo del patinaje artístico."
        breadcrumb={[{ name: "Blog", href: "/blog" }]}
      />
      
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <CardBlog 
            date="12 May 2025" 
            title="Cómo elegir tus primeros patines" 
            description="Consejos para comenzar con el pie derecho y el equipo ideal."
            image="from-blue-400 to-indigo-500"
          />
          <CardBlog 
            date="05 May 2025" 
            title="La importancia del calentamiento" 
            description="Prepara tu cuerpo y mente para brillar en la pista con seguridad."
            image="from-pink-400 to-rose-500"
          />
          <CardBlog 
            date="28 Abr 2025" 
            title="Historias que inspiran" 
            description="Conoce a nuestras patinadoras estrella y su camino al éxito."
            image="from-purple-400 to-fuchsia-500"
          />
        </div>
        
        <div className="mt-16 bg-hero-pink/20 rounded-4xl p-12 text-center border border-primary/5">
          <h3 className="text-xl font-bold text-main-black mb-4">¿Quieres leer más?</h3>
          <p className="text-main-gray max-w-lg mx-auto text-sm">
            Estamos preparando nuevos artículos técnicos y entrevistas exclusivas para nuestra comunidad.
          </p>
          <div className="mt-6 inline-block px-4 py-2 bg-white rounded-full text-primary font-bold text-[10px] uppercase tracking-widest shadow-sm">
            Fase 3: Contenido Dinámico
          </div>
        </div>
      </section>
    </div>
  );
}
