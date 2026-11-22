"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Avatar from "../../../components/ui/Avatar";

export interface PodiumMember {
  position: 1 | 2 | 3;
  member: {
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    equippedFrame?: { styleKey: string } | null;
  };
  xp: number;
  level: number;
}

interface PodiumProps {
  members: PodiumMember[];
}

const PODIUM_CONFIG = {
  1: {
    height: "h-48",
    color: "bg-brand-accent text-amber-950",
    avatarSize: "xl" as const,
    label: "1º",
    crown: true,
  },
  2: {
    height: "h-36",
    color: "bg-[#CBD5E1] text-slate-800",
    avatarSize: "lg" as const,
    label: "2º",
    crown: false,
  },
  3: {
    height: "h-36",
    color: "bg-[#B45309] text-white",
    avatarSize: "lg" as const,
    label: "3º",
    crown: false,
  },
};

function formatName(firstName: string, lastName: string): string {
  const full = `${firstName} ${lastName}`.trim();
  return full.length > 20 ? `${full.slice(0, 19)}…` : full;
}

function PodiumStep({ data }: { data: PodiumMember }) {
  const cfg = PODIUM_CONFIG[data.position];
  const name = formatName(data.member.firstName, data.member.lastName);

  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      transition={{ delay: data.position * 0.15, duration: 0.5, ease: "easeOut" }}
      viewport={{ once: true }}
      data-testid={`podium-step-${data.position}`}
      className="flex-1 flex flex-col items-center justify-end"
    >
      <div className="relative flex flex-col items-center mb-3">
        {cfg.crown && (
          <span className="text-2xl absolute -top-7 animate-bounce" role="img" aria-label="Corona">
            👑
          </span>
        )}
        <Avatar
          src={data.member.avatarUrl}
          name={name}
          size={cfg.avatarSize}
          frameKey={data.member.equippedFrame?.styleKey}
        />
        <span className="font-black text-sm text-[#0F172A] mt-2 text-center max-w-[130px] truncate">
          {name}
        </span>
        <span className="text-xs font-black text-pink-500">
          {data.xp.toLocaleString("es-CL")} XP
        </span>
      </div>

      <div
        className={`w-full ${cfg.height} ${cfg.color} rounded-t-3xl flex flex-col items-center justify-center shadow-md font-black text-3xl`}
      >
        <span>{cfg.label}</span>
        <span className="text-xs opacity-80 uppercase tracking-widest mt-1">
          Nivel {data.level}
        </span>
      </div>
    </motion.div>
  );
}

export default function Podium({ members }: PodiumProps) {
  const first = members.find((m) => m.position === 1);
  const second = members.find((m) => m.position === 2);
  const third = members.find((m) => m.position === 3);

  if (!first || !second || !third) return null;

  // Render en orden visual 2º - 1º - 3º
  const ordered = [second, first, third];

  return (
    <div
      data-testid="podium-container"
      className="flex flex-col md:flex-row items-end justify-center gap-4 pt-8 px-4 pb-0 bg-linear-to-b from-pink-50/40 to-transparent rounded-3xl border border-pink-100/50 mb-8"
    >
      {ordered.map((item) => (
        <PodiumStep key={item.position} data={item} />
      ))}
    </div>
  );
}

