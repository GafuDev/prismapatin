# 🧠 CODEX PROMPT — HERO PREMIUM GLIDE (CURVA + PARTÍCULAS)

## CONTEXTO

Proyecto Next.js con sistema Glide UI activo.

Objetivo: crear Hero premium con animación tipo Apple (sutil, elegante, fluida).

---

# 🎯 OBJETIVO

Implementar un Hero con:

* patín animado en trayectoria curva
* trazo tipo hielo (SVG)
* partículas sutiles
* rendimiento optimizado

---

# 📁 ARCHIVO

Crear:
`/apps/web/components/home/GlideHeroPro.tsx`
código de ejemplo:

"use client";

/**
 * HERO PREMIUM GLIDE
 * - Trayectoria curva tipo hielo
 * - Partículas sutiles
 * - Movimiento elegante (no invasivo)
 * - Optimizado para performance
 */

import { motion } from "framer-motion";
import Image from "next/image";
import { useMemo } from "react";

export default function GlideHeroPro() {
  // Generación de partículas ligera (memoizada)
  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      delay: i * 0.3,
      x: Math.random() * 100,
      y: Math.random() * 50,
    }));
  }, []);

  return (
    <section className="relative overflow-hidden py-28 px-6">
      {/* Fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-white to-purple-100 opacity-70" />

      {/* CONTENIDO */}
      <div className="relative z-10 max-w-6xl mx-auto text-center">
        <h1 className="text-5xl font-semibold text-slate-900">
          Deslízate hacia tu mejor versión
        </h1>

        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
          Elegancia, técnica y disciplina en cada movimiento.
        </p>

        <button className="mt-8 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-400 to-pink-400 text-white shadow-md hover:shadow-lg transition">
          Comenzar ahora
        </button>
      </div>

      {/* PATÍN EN CURVA */}
      <motion.div
        className="absolute bottom-16 left-[-120px]"
        initial={{ x: 0, y: 0, rotate: -10, opacity: 0 }}
        animate={{
          x: "110vw",
          y: [-20, -60, -30, 0], // curva simulada
          rotate: [-10, 5, -5, 0],
          opacity: 1,
        }}
        transition={{
          duration: 10,
          ease: "easeInOut",
        }}
      >
        <Image
          src="/images/skate.png"
          alt="Patín artístico"
          width={110}
          height={110}
          priority
        />
      </motion.div>

      {/* TRAZO CURVO (HIELO) */}
      <motion.svg
        className="absolute bottom-20 left-0 w-full h-[120px]"
        viewBox="0 0 1200 120"
        fill="none"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.5 }}
        transition={{ duration: 10, ease: "easeInOut" }}
      >
        <motion.path
          d="M0 80 Q 300 20 600 80 T 1200 60"
          stroke="url(#gradient)"
          strokeWidth="2"
          fill="transparent"
        />
        <defs>
          <linearGradient id="gradient">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="50%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
      </motion.svg>

      {/* PARTÍCULAS */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-2 h-2 rounded-full bg-blue-200 opacity-40"
          style={{
            left: `${p.x}%`,
            bottom: `${p.y}px`,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0, 1.2, 0],
            y: [-10, -30],
          }}
          transition={{
            duration: 4,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
      ))}
    </section>
  );
}

Integrar en:
`/apps/web/app/(public)/page.tsx`

---

# 🧱 REQUISITOS

## 1. PATÍN

* imagen o SVG
* animación curva (x + y + rotate)
* duración: 8–12s
* easing suave

---

## 2. TRAYECTORIA

* usar SVG path
* animar con pathLength
* gradiente Glide (azul → violeta → rosa)

---

## 3. PARTÍCULAS

* máximo 10–15
* animación:

  * fade
  * escala
  * desplazamiento vertical
* NO saturar

---

## 4. UX

* animación suave
* sin loops agresivos
* no distraer del contenido

---

## 5. PERFORMANCE

* usar transform (x, y)
* evitar re-render innecesario
* usar useMemo para partículas

---

## 6. SEGURIDAD

* sin dangerouslySetInnerHTML
* sin scripts externos
* cumplir CSP

---

## 7. DISEÑO

* consistente con Glide UI
* mucho espacio en blanco
* tipografía limpia

---

## 8. LOGGING

* registrar errores si render falla

---

# 🧪 VALIDACIÓN

* sin lag en mobile
* sin errores consola
* animación fluida
* no afecta interacción

---

# 🚫 REGLAS

* NO sobrecargar animaciones
* NO usar librerías innecesarias
* NO romper layout existente

---

# ✅ DONE CRITERIA

* Hero funcional
* animación curva visible
* partículas sutiles
* experiencia premium

---

# 🧠 COMPORTAMIENTO

Actuar como:
Frontend Engineer + Motion Designer

Priorizar:
elegancia > espectacularidad
