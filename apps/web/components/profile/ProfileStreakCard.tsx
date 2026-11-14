"use client";

import * as React from "react";
import { motion } from "framer-motion";

interface ProfileStreakCardProps {
  days: number;
}

function streakTitle(days: number): string {
  if (days === 0) return "Enciende tu fuego";
  if (days < 7) return "¡Sigue así!";
  if (days < 30) return "¡En racha!";
  return "Imparable";
}

function FireHalo() {
  return (
    <motion.span
      className="absolute inset-0 rounded-2xl bg-orange-300/40"
      animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
      aria-hidden
    />
  );
}

function ActiveFire({ days }: { days: number }) {
  const shadowClass =
    days >= 30
      ? "drop-shadow-[0_0_12px_rgba(239,68,68,0.8)]"
      : days >= 7
      ? "drop-shadow-[0_0_8px_rgba(244,114,182,0.7)]"
      : "drop-shadow-[0_0_4px_rgba(251,146,60,0.5)]";

  return (
    <motion.span
      animate={{
        scale: [1, 1.15, 1, 1.1, 1],
        rotate: [0, 5, -5, 3, 0],
        y: [0, -2, 0, -1, 0],
      }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      className={`relative text-3xl ${shadowClass}`}
      style={{ display: "inline-block" }}
      aria-label={`Racha de ${days} días`}
    >
      🔥
    </motion.span>
  );
}

export function StreakFire({ days }: { days: number }) {
  if (days === 0) {
    return (
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
        <span className="text-2xl opacity-40 grayscale">🕯️</span>
      </div>
    );
  }

  return (
    <div className="relative w-14 h-14 rounded-2xl bg-linear-to-br from-orange-50 to-pink-50 flex items-center justify-center">
      {days >= 7 && <FireHalo />}
      <ActiveFire days={days} />
    </div>
  );
}

export default function ProfileStreakCard({ days }: ProfileStreakCardProps) {
  return (
    <div className="bg-white rounded-3xl border border-pink-50 shadow-sm p-5 flex items-center gap-4">
      <StreakFire days={days} />
      <div>
        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          {streakTitle(days)}
        </p>
        <p className="text-2xl font-black text-slate-800 leading-none">
          {days} {days === 1 ? "día" : "días"}
        </p>
      </div>
    </div>
  );
}
