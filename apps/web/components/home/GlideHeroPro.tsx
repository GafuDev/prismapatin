"use client";

/**
 * HERO PREMIUM GLIDE
 * - Trayectoria curva tipo hielo
 * - Partículas sutiles
 * - Movimiento elegante (no invasivo)
 * - Optimizado para performance
 * - Alineado con paleta Prisma Patín (Pink/Violet)
 */

import { motion } from "framer-motion";
import Link from "next/link";
import { useMemo } from "react";

export default function GlideHeroPro() {
  // Generación de partículas ligera (memoizada)
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      delay: i * 0.4,
      x: Math.random() * 100,
      y: Math.random() * 60,
    }));
  }, []);

  return (
    <section className="relative overflow-hidden pt-20 pb-32 px-6 md:px-12 rounded-[3rem] bg-white shadow-sm border border-pink-50">
      {/* Fondo Ambiente */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-50 via-white to-purple-50 opacity-60" />
      
      {/* Círculos de luz suaves */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[100px] -z-10" />

      {/* CONTENIDO PRINCIPAL */}
      <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <motion.div 
          className="space-y-8 text-left"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Club de Patinaje Artístico
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-main-black leading-[1.05] tracking-tight">
            Aquí comienzan <br />
            tus mejores <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              piruetas
            </span>
          </h1>

          <p className="text-main-gray text-lg md:text-xl max-w-lg leading-relaxed font-medium">
            En Prisma Patín formamos más que patinadoras, formamos sueños sobre ruedas. Técnica, pasión y amistad en cada giro.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              href="/join"
              className="bg-gradient-to-r from-primary to-secondary text-white px-10 py-4 rounded-full font-bold text-lg shadow-xl shadow-primary/20 hover:scale-105 transition-all relative overflow-hidden group"
            >
              <span className="relative z-10">Quiero ser patinadora →</span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </Link>
            <Link
              href="/info"
              className="bg-white text-main-black border-2 border-slate-100 px-10 py-4 rounded-full font-bold text-lg hover:bg-slate-50 transition-all shadow-sm"
            >
              Conocer más
            </Link>
          </div>

          <div className="flex items-center gap-6 pt-6">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-100 overflow-hidden shadow-sm">
                  <div className={`w-full h-full bg-gradient-to-br from-pink-${i}00 to-purple-${i}00`} />
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex text-primary text-sm">★★★★★</div>
              <p className="text-main-gray font-bold text-sm">+120 patinadoras activas</p>
            </div>
          </div>
        </motion.div>

        {/* ÁREA VISUAL DERECHA (PATINADORA / COMPOSICIÓN) */}
        <div className="relative aspect-square max-w-xl mx-auto w-full">
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/10 to-secondary/10 border border-white shadow-inner"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          />
          
          {/* Texto flotante cursivo */}
          <motion.div 
            className="absolute right-0 top-1/4 z-20"
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="text-primary font-serif italic text-3xl md:text-4xl drop-shadow-sm select-none opacity-80">
              Deslízate<br/>brilla<br/>inspira
            </span>
          </motion.div>

          {/* Círculo de acento rosa */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[85%] bg-primary/5 rounded-full blur-2xl" />
          
          {/* Elemento central (Placeholder para imagen de patinadora) */}
          <div className="absolute inset-12 rounded-full overflow-hidden flex items-center justify-center">
             <div className="w-full h-full bg-gradient-to-br from-pink-100/50 to-purple-100/50 flex items-center justify-center text-primary/30 font-black text-8xl opacity-40 italic">
               PRISMA
             </div>
          </div>

          {/* Partículas animadas */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-1.5 h-1.5 rounded-full bg-primary/30"
              style={{
                left: `${p.x}%`,
                bottom: `${p.y}%`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 0.8, 0],
                scale: [0, 1.5, 0],
                y: [0, -40],
              }}
              transition={{
                duration: 4,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      </div>

      {/* TRAZO CURVO (HIELO) - SVG ANIMADO */}
      <motion.svg
        className="absolute bottom-0 left-0 w-full h-[200px] pointer-events-none opacity-20"
        viewBox="0 0 1200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.path
          d="M0 150 C 300 50, 900 250, 1200 100"
          stroke="url(#glide-gradient)"
          strokeWidth="3"
          strokeDasharray="10 20"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 5, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
        />
        <defs>
          <linearGradient id="glide-gradient" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F472B6" />
            <stop offset="1" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
      </motion.svg>
    </section>
  );
}
