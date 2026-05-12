"use client";

import React from "react";
import Link from "next/link";
import CardProgreso from "../../components/ui/CardProgreso";
import CardBlog from "../../components/ui/CardBlog";
import MotionWrapper from "../../components/ui/MotionWrapper";
import GlideHeroPro from "../../components/home/GlideHeroPro";

export default function HomePage() {
  return (
    <div className="space-y-32 pb-32 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* SECCIÓN 1: HERO PREMIUM */}
      <GlideHeroPro />

      {/* SECCIÓN 2: DIFERENCIAL Y PROGRESO */}
      <MotionWrapper delay={0.2}>
        <section className="grid md:grid-cols-2 gap-16 items-start">
          <div className="space-y-10 p-4">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-black text-main-black leading-tight">
                Creamos recuerdos que duran para siempre
              </h2>
              <div className="w-20 h-1.5 bg-gradient-to-r from-primary to-secondary rounded-full" />
            </div>
            
            <div className="grid gap-8">
              {[
                { title: "Entrenadores certificados", desc: "Profesionales apasionados por enseñar y motivar.", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" },
                { title: "Ambiente seguro y positivo", desc: "Un lugar donde puedes ser tú misma y crecer.", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { title: "Competiciones y eventos", desc: "Vive la emoción de compartir tu talento.", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
              ].map((item) => (
                <div key={item.title} className="flex gap-6 group">
                  <div className="w-14 h-14 shrink-0 rounded-2xl bg-white border border-pink-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-main-black text-lg">{item.title}</h4>
                    <p className="text-main-gray text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <CardProgreso />
        </section>
      </MotionWrapper>

      {/* SECCIÓN 3: BLOG */}
      <MotionWrapper delay={0.2}>
        <section className="space-y-12">
          <div className="flex justify-between items-end border-b border-pink-50 pb-6">
            <div className="space-y-2">
              <h2 className="text-4xl font-black text-main-black tracking-tight">En nuestro blog</h2>
              <p className="text-main-gray font-medium">Tips, noticias e historias de nuestra comunidad.</p>
            </div>
            <Link href="/blog" className="text-primary font-bold hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              Ver todos <span>→</span>
            </Link>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <CardBlog 
              date="12 May 2025" 
              title="Cómo elegir tus primeros patines" 
              description="Consejos para comenzar con el pie derecho y el equipo ideal."
              image="from-primary to-secondary"
            />
            <CardBlog 
              date="05 May 2025" 
              title="La importancia del calentamiento" 
              description="Prepara tu cuerpo y mente para brillar en la pista con seguridad."
              image="from-secondary to-accent"
            />
            <CardBlog 
              date="28 Abr 2025" 
              title="Historias que inspiran" 
              description="Conoce a nuestras patinadoras estrella y su camino al éxito."
              image="from-accent to-primary"
            />
          </div>
        </section>
      </MotionWrapper>

      {/* SECCIÓN 4: CTA BANNER */}
      <MotionWrapper delay={0.3}>
        <section className="relative overflow-hidden rounded-[4xl] bg-gradient-to-br from-primary via-primary to-secondary p-12 md:p-24 text-center text-white shadow-2xl shadow-primary/20">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/white-diamond.png')]" />
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 max-w-3xl mx-auto space-y-10">
            <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tight">¿Lista para vivir tu mejor versión?</h2>
            <p className="text-white/90 text-lg md:text-xl font-medium max-w-xl mx-auto">Únete a nuestra familia y descubre lo que puedes lograr sobre ruedas.</p>
            <Link
              href="/join"
              className="inline-block bg-white text-primary px-12 py-5 rounded-full font-black text-xl hover:scale-105 hover:shadow-2xl transition-all shadow-xl shadow-black/10"
            >
              Quiero unirme ahora
            </Link>
          </div>
          
          {/* Adornos flotantes */}
          <div className="absolute left-10 top-10 w-12 h-12 border-4 border-white/20 rounded-full animate-ping" />
          <div className="absolute right-20 bottom-10 w-8 h-8 bg-white/20 rounded-lg rotate-45 animate-bounce" />
        </section>
      </MotionWrapper>

      {/* SECCIÓN 5: VIBE VISUAL */}
      <MotionWrapper delay={0.4}>
        <section className="space-y-12">
          <div className="flex items-center gap-6">
            <div className="h-[2px] flex-grow bg-gradient-to-r from-transparent via-pink-100 to-transparent" />
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.2em] text-xs">
              Vibe Visual:<span className="text-lg">💖</span>
            </div>
            <div className="h-[2px] flex-grow bg-gradient-to-r from-transparent via-pink-100 to-transparent" />
          </div>
          
          <div className="grid md:grid-cols-2 gap-6 h-[300px] md:h-[500px]">
            <div className="rounded-[3rem] bg-slate-100 overflow-hidden relative group border border-white shadow-sm">
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-10">
                <span className="text-white font-black text-2xl tracking-tight">Pasión por el arte</span>
              </div>
              <div className="w-full h-full bg-gradient-to-br from-pink-50 to-white flex items-center justify-center text-primary/10 font-black text-8xl italic">ART</div>
            </div>
            <div className="rounded-[3rem] bg-slate-100 overflow-hidden relative group border border-white shadow-sm">
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-transparent to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-10">
                <span className="text-white font-black text-2xl tracking-tight">Equipo unido</span>
              </div>
              <div className="w-full h-full bg-gradient-to-br from-purple-50 to-white flex items-center justify-center text-secondary/10 font-black text-8xl italic">TEAM</div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Pasión", sub: "por cada giro", color: "bg-pink-50/50", border: "border-pink-100" },
              { label: "Disciplina", sub: "que te hace fuerte", color: "bg-purple-50/50", border: "border-purple-100" },
              { label: "Amistad", sub: "que te acompaña", color: "bg-blue-50/50", border: "border-blue-100" },
              { label: "Sueños", sub: "que se cumplen", color: "bg-rose-50/50", border: "border-rose-100" },
            ].map((item) => (
              <div key={item.label} className={`${item.color} ${item.border} p-8 rounded-[2.5rem] border text-center space-y-3 hover:scale-105 transition-transform cursor-default shadow-sm hover:shadow-md`}>
                <h5 className="font-black text-primary uppercase text-sm tracking-widest">{item.label}</h5>
                <p className="text-main-black/60 text-xs font-bold">{item.sub}</p>
              </div>
            ))}
          </div>
        </section>
      </MotionWrapper>
    </div>
  );
}
