"use client";

import React from "react";
import Link from "next/link";
import CardProgreso from "../../components/ui/CardProgreso";
import CardBlog from "../../components/ui/CardBlog";
import MotionWrapper from "../../components/ui/MotionWrapper";

export default function HomePage() {
  return (
    <div className="space-y-24 pb-24 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* SECCIÓN 1: HERO */}
      <section className="relative pt-12 md:pt-20">
        <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
          <MotionWrapper direction="left" delay={0.2}>
            <div className="space-y-8">
              <h1 className="text-5xl md:text-7xl font-bold text-main-black leading-[1.1] tracking-tight">
                Aquí comienzan <br />
                tus mejores <br />
                <span className="relative">
                  piruetas
                  <svg className="absolute -bottom-2 left-0 w-full h-3 text-primary" viewBox="0 0 200 20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 10 C 50 20, 150 0, 200 10" stroke="currentColor" strokeWidth="3" fill="transparent" strokeDasharray="5,5" />
                  </svg>
                </span>
              </h1>
              <p className="text-main-gray text-lg md:text-xl max-w-md leading-relaxed">
                En Prisma Patín formamos más que patinadoras, formamos sueños sobre ruedas. Técnica, pasión y amistad en cada giro.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/join"
                  className="bg-primary text-white px-8 py-4 rounded-full font-bold text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-all"
                >
                  Quiero ser patinadora →
                </Link>
                <Link
                  href="/info"
                  className="border-2 border-primary text-primary px-8 py-4 rounded-full font-bold text-lg hover:bg-primary/5 transition-all"
                >
                  Conocer más
                </Link>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                      <div className={`w-full h-full bg-gradient-to-br from-pink-${i}00 to-purple-${i}00`} />
                    </div>
                  ))}
                </div>
                <span className="text-main-gray font-medium text-sm">+120 patinadoras felices</span>
              </div>
            </div>
          </MotionWrapper>

          <MotionWrapper direction="right" delay={0.4}>
            <div className="relative">
              {/* Círculo de fondo rosa */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-hero-pink rounded-full blur-3xl -z-10" />
              <div className="relative aspect-square w-full max-w-lg mx-auto bg-hero-pink/50 rounded-full overflow-hidden flex items-center justify-center border border-white/40 shadow-inner">
                {/* Placeholder para la patinadora */}
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-secondary/10" />
                <div className="text-primary/40 font-black text-9xl select-none">SKATE</div>
                
                {/* Texto flotante cursivo */}
                <div className="absolute right-4 top-1/4 -rotate-12 animate-bounce duration-[3000ms]">
                    <span className="text-primary font-serif italic text-2xl drop-shadow-sm">Deslízate<br/>brilla<br/>inspira</span>
                </div>
              </div>
            </div>
          </MotionWrapper>
        </div>
      </section>

      {/* SECCIÓN 2: DIFERENCIAL Y PROGRESO */}
      <MotionWrapper delay={0.2}>
        <section className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-8 p-4">
            <h2 className="text-4xl font-bold text-main-black max-w-xs">
              Creamos recuerdos que duran para siempre
            </h2>
            
            <div className="grid gap-6">
              {[
                { title: "Entrenadores certificados", desc: "Profesionales apasionados por enseñar y motivar.", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" },
                { title: "Ambiente seguro y positivo", desc: "Un lugar donde puedes ser tú misma y crecer.", icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" },
                { title: "Competiciones y eventos", desc: "Vive la emoción de compartir tu talento.", icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 group">
                  <div className="w-12 h-12 shrink-0 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-main-black">{item.title}</h4>
                    <p className="text-main-gray text-sm">{item.desc}</p>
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
          <div className="flex justify-between items-end">
            <h2 className="text-4xl font-bold text-main-black">En nuestro blog</h2>
            <Link href="/blog" className="text-primary font-bold hover:underline">Ver todos →</Link>
          </div>
          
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
        </section>
      </MotionWrapper>

      {/* SECCIÓN 4: CTA BANNER */}
      <MotionWrapper delay={0.3}>
        <section className="relative overflow-hidden rounded-[3rem] bg-gradient-to-r from-secondary to-primary p-12 md:p-20 text-center text-white">
          <div className="absolute inset-0 opacity-10 bg-white/10" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-5xl font-black">¿Lista para vivir tu mejor versión?</h2>
            <p className="text-white/80 text-lg">Únete a nuestra familia y descubre lo que puedes lograr sobre ruedas.</p>
            <Link
              href="/join"
              className="inline-block bg-white text-primary px-10 py-4 rounded-full font-black text-lg hover:scale-105 transition-all shadow-xl shadow-black/10"
            >
              Quiero unirme
            </Link>
          </div>
          
          {/* Adornos flotantes */}
          <div className="absolute left-10 top-10 w-12 h-12 border-4 border-white/20 rounded-full animate-ping" />
          <div className="absolute right-20 bottom-10 w-8 h-8 bg-white/20 rounded-lg rotate-45" />
        </section>
      </MotionWrapper>

      {/* SECCIÓN 5: VIBE VISUAL */}
      <MotionWrapper delay={0.4}>
        <section className="space-y-8">
          <div className="flex items-center gap-4 text-primary font-black uppercase tracking-widest text-sm">
            <span className="h-[2px] w-12 bg-primary/20" />
            Vibe Visual: Glide
            <span className="text-xl">♥</span>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4 h-[300px] md:h-[400px]">
            <div className="rounded-4xl bg-gray-200 overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                <span className="text-white font-bold text-xl">Pasión por el arte</span>
              </div>
              <div className="w-full h-full bg-gradient-to-br from-blue-100 to-pink-100 flex items-center justify-center text-primary/20 font-black text-6xl">PICTURE</div>
            </div>
            <div className="rounded-4xl bg-gray-200 overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                <span className="text-white font-bold text-xl">Equipo unido</span>
              </div>
              <div className="w-full h-full bg-gradient-to-br from-purple-100 to-orange-100 flex items-center justify-center text-primary/20 font-black text-6xl">TEAM</div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Pasión", sub: "por cada giro", color: "bg-pink-50" },
              { label: "Disciplina", sub: "que te hace fuerte", color: "bg-purple-50" },
              { label: "Amistad", sub: "que te acompaña", color: "bg-blue-50" },
              { label: "Sueños", sub: "que se cumplen", color: "bg-rose-50" },
            ].map((item) => (
              <div key={item.label} className={`${item.color} p-6 rounded-3xl border border-white text-center space-y-2`}>
                <h5 className="font-black text-primary uppercase text-xs tracking-tighter">{item.label}</h5>
                <p className="text-main-black/60 text-xs">{item.sub}</p>
              </div>
            ))}
          </div>
        </section>
      </MotionWrapper>
    </div>
  );
}
