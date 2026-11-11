/**
 * ProfileStreakCard.tsx — Tarjeta de racha de actividad con fuego animado.
 */
"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Card from "../ui/Card";

function streakTitle(days: number): string {
  if (days === 0) return "Enciende tu fuego";
  if (days < 7) return "¡Sigue así!";
  if (days < 30) return "¡En racha!";
  return "Imparable";
}

function getFireClass(days: number): string {
  if (days >= 30) {
    return "relative text-5xl drop-shadow-[0_0_12px_rgba(239,68,68,0.7)]";
  }
  if (days >= 7) {
    return "relative text-4xl drop-shadow-[0_0_8px_rgba(244,114,182,0.6)]";
  }
  return "relative text-4xl";
}

function StreakFire({ days }: { days: number }) {
  if (days === 0) {
    return <span className="text-3xl opacity-40 grayscale">🕯️</span>;
  }
  return (
    <div className="relative inline-block">
      {days >= 7 && (
        <span className="absolute inset-0 rounded-full bg-pink-300/40 animate-ping" aria-hidden />
      )}
      <motion.span
        animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        className={getFireClass(days)}
        aria-label={`Racha de ${days} días`}
      >
        🔥
      </motion.span>
    </div>
  );
}

export default function ProfileStreakCard({ days }: { days: number }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-hero-pink flex items-center justify-center shrink-0">
          <StreakFire days={days} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-wider text-main-gray">
            {streakTitle(days)}
          </p>
          <p className="text-2xl font-black text-main-black">
            {days} {days === 1 ? "día" : "días"}
          </p>
        </div>
      </div>
    </Card>
  );
}
