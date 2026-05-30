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
import { Star, Sparkles } from "lucide-react";

const BADGE_GRADIENTS = [
  "from-pink-100 to-purple-100",
  "from-pink-200 to-purple-200",
  "from-pink-300 to-purple-300",
  "from-pink-400 to-purple-400"
];

const PARTICLES = [
  { id: 0, delay: 0, x: 12, y: 10 },
  { id: 1, delay: 0.4, x: 30, y: 18 },
  { id: 2, delay: 0.8, x: 55, y: 26 },
  { id: 3, delay: 1.2, x: 75, y: 15 },
  { id: 4, delay: 1.6, x: 22, y: 42 },
  { id: 5, delay: 2.0, x: 40, y: 50 },
  { id: 6, delay: 2.4, x: 62, y: 38 },
  { id: 7, delay: 2.8, x: 85, y: 48 },
  { id: 8, delay: 3.2, x: 15, y: 55 },
  { id: 9, delay: 3.6, x: 45, y: 60 },
  { id: 10, delay: 4.0, x: 68, y: 52 },
  { id: 11, delay: 4.4, x: 90, y: 30 },
  { id: 12, delay: 4.8, x: 28, y: 26 },
  { id: 13, delay: 5.2, x: 52, y: 14 },
  { id: 14, delay: 5.6, x: 72, y: 8 }
];

export default function GlideHeroPro() {
  const particles = PARTICLES;

  return (
    <section className=" relative overflow-hidden pt-20 pb-32 px-6 md:px-12 rounded-[3rem] border border-white/40 bg-gradient-to-br from-[#FFF1F8] via-[#FDF7FF] to-[#EEF4FF] shadow-[0_30px_80px_rgba(167,139,250,0.15)] backdrop-blur-xl">
      {/* Fondo Ambiente */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(244,114,182,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(167,139,250,0.18),transparent_35%)] pointer-events-none" />
      {/* Círculos de luz suaves */}
      <div className="absolute -top-40 -right-20 w-[32rem] h-[32rem] bg-pink-400/20 rounded-full blur-[140px] animate-pulse pointer-events-none" />
      <div className="absolute -bottom-40 -left-20 w-[32rem] h-[32rem] bg-purple-400/20 rounded-full blur-[140px] pointer-events-none" />

      {/* CONTENIDO PRINCIPAL */}
      <div className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          className="space-y-8 text-left"
          initial={false}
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
              piruetas
            </span>
          </h1>

          <p className="text-main-gray text-lg md:text-xl max-w-lg leading-relaxed font-medium">
            En Prisma Patín formamos más que patinadoras, formamos sueños sobre ruedas. Técnica,
            pasión y amistad en cada giro.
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
              className="bg-white/70 backdrop-blur-md text-main-black border border-white/60 px-10 py-4 rounded-full font-bold text-lg hover:scale-105 hover:bg-white transition-all shadow-lg shadow-purple-200/30"
            >
              Conocer más
            </Link>
          </div>

          <div className="flex items-center gap-6 pt-6">
            <div className="flex -space-x-3">
              {BADGE_GRADIENTS.map((gradient, index) => (
                <div
                  key={index}
                  className="w-12 h-12 rounded-full border-4 border-white bg-slate-100 overflow-hidden shadow-sm"
                >
                  <div className={`w-full h-full bg-gradient-to-br ${gradient}`} />
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-main-gray font-bold text-sm">+120 patinadoras activas</p>
            </div>
          </div>
        </motion.div>

        {/* ÁREA VISUAL DERECHA (PATINADORA / COMPOSICIÓN) */}
        {/* Agregado overflow-hidden y position relative para evitar desbordes */}
        <div className="relative aspect-square max-w-xl mx-auto w-full overflow-hidden rounded-[3rem]">
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/10 to-secondary/10 border border-white shadow-inner pointer-events-none"
            initial={false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          />

          {/* Texto flotante cursivo controlado y limitado */}
          <motion.div
            className="
    absolute
    right-6
    top-10
    z-20
    pointer-events-none
  "
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div
              className="
      px-8
      py-6
      rounded-[2rem]
      bg-white/30
      backdrop-blur-xl
      border
      border-white/40
      shadow-[0_20px_50px_rgba(244,114,182,0.18)]
    "
            >
              <span
                className="
        text-transparent
        bg-clip-text
        bg-gradient-to-br
        from-[#F472B6]
        via-[#C084FC]
        to-[#60A5FA]
        font-black
        italic
        text-3xl
        md:text-4xl
        leading-tight
        block
        text-right
      "
              >
                Deslízate
                <br />
                brilla
                <br />
                inspira
              </span>
            </div>
          </motion.div>

          {/* Círculo de acento rosa */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[85%] bg-primary/5 rounded-full blur-2xl pointer-events-none" />

          {/* Elemento central */}
          <div className="absolute inset-10 rounded-full overflow-hidden flex items-center justify-center pointer-events-none">
            <div
              className="
      relative
      w-full
      h-full
      rounded-full
      bg-gradient-to-br
      from-white/50
      via-pink-100/30
      to-purple-100/40
      border
      border-white/50
      shadow-inner
      backdrop-blur-2xl
      flex
      flex-col
      items-center
      justify-center
    "
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(244,114,182,0.18),transparent_60%)]" />

              <Sparkles className="w-20 h-20 text-primary/40 mb-4" />

              <span
                className="
        text-transparent
        bg-clip-text
        bg-gradient-to-r
        from-primary
        to-secondary
        font-black
        text-4xl
        uppercase
        tracking-[0.4em]
      "
              >
                Prisma
              </span>

              <div className="mt-3 text-xs uppercase tracking-[0.5em] text-main-black/40 font-bold">
                Patínaje Artístico
              </div>
            </div>
          </div>

          {/* Partículas animadas controladas */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-1.5 h-1.5 rounded-full bg-primary/30 pointer-events-none"
              style={{
                left: `${p.x}%`,
                bottom: `${p.y}%`
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 0.6, 0],
                scale: [0, 1.2, 0],
                y: [0, -20]
              }}
              transition={{
                duration: 4,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
      </div>

      {/* TRAZO CURVO (HIELO) - SVG ANIMADO */}
      <motion.svg
        className="absolute bottom-0 left-0 w-full h-50 pointer-events-none opacity-20"
        viewBox="0 0 1200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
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
          <linearGradient
            id="glide-gradient"
            x1="0"
            y1="0"
            x2="1200"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F472B6" />
            <stop offset="1" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
      </motion.svg>
    </section>
  );
}
