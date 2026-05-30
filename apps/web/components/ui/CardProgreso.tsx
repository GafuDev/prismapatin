"use client";

import React from "react";

interface ProgressItemProps {
  label: string;
  value: number;
}

const ProgressItem = ({ label, value }: ProgressItemProps) => (
  <div className="space-y-2">

    <div className="flex justify-between items-center text-sm font-semibold">

      <span className="text-main-black/70">
        {label}
      </span>

      <span className="text-main-black font-black">
        {value}%
      </span>

    </div>

    {/* Barra */}
    <div className="h-3 w-full bg-white/40 rounded-full overflow-hidden backdrop-blur-sm">

      <div
        className="
          h-full
          rounded-full
          bg-gradient-to-r
          from-[#F472B6]
          via-[#C084FC]
          to-[#60A5FA]
          shadow-md
          shadow-pink-300/40
          transition-all
          duration-1000
          ease-out
        "
        style={{ width: `${value}%` }}
      />

    </div>
  </div>
);

export default function CardProgreso() {

  const stats = [
    { label: "Técnica", value: 85 },
    { label: "Expresión", value: 70 },
    { label: "Fuerza", value: 60 },
    { label: "Confianza", value: 90 },
  ];

  return (

    <div
      className="
        relative
        overflow-hidden
        p-8
        rounded-[2.5rem]
        border
        border-white/40
        bg-gradient-to-br
        from-white/80
        via-pink-50/70
        to-purple-50/80
        backdrop-blur-xl
        shadow-[0_20px_60px_rgba(244,114,182,0.15)]
        flex
        flex-col
        gap-6
      "
    >

      {/* Glow */}
      <div className="absolute -top-20 -right-20 w-48 h-48 bg-pink-300/20 rounded-full blur-3xl" />

      <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-purple-300/20 rounded-full blur-3xl" />

      {/* Header */}
      <div className="relative flex items-center justify-between">

        <h3 className="text-2xl font-black text-main-black tracking-tight">
          Tu progreso nos mueve
        </h3>

        <div
          className="
            w-12
            h-12
            rounded-2xl
            bg-gradient-to-br
            from-[#F472B6]
            to-[#A78BFA]
            flex
            items-center
            justify-center
            text-white
            shadow-lg
            shadow-pink-300/40
          "
        >

          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >

            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />

          </svg>
        </div>
      </div>

      {/* Stats */}
      <div className="relative space-y-6">
        {stats.map((stat) => (
          <ProgressItem
            key={stat.label}
            label={stat.label}
            value={stat.value}
          />
        ))}
      </div>
    </div>
  );
}
