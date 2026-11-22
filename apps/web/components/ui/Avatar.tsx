"use client";

import * as React from "react";
import { getFrameStyle } from "../../lib/frames";

export interface AvatarProps {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  frameKey?: string | null;
}

const SIZE_PX_MAP = {
  sm: 32,
  md: 48,
  lg: 64,
  xl: 96,
  "2xl": 128,
} as const;

const TEXT_SIZE_MAP = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
  xl: "text-lg",
  "2xl": "text-2xl",
} as const;

// Extrae hasta 2 iniciales del nombre
export function getInitials(name?: string | null): string {
  if (!name) return "??";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return (parts[0]?.[0] ?? "?").toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

function BaseAvatar({
  src,
  name,
  size = "md",
  className = "",
}: Omit<AvatarProps, "frameKey">) {
  const px = SIZE_PX_MAP[size];
  const textSize = TEXT_SIZE_MAP[size];

  if (src) {
    return (
      <div
        style={{ width: px, height: px }}
        className={`relative rounded-full overflow-hidden shrink-0 ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`Avatar de ${name}`}
          width={px}
          height={px}
          className="rounded-full object-cover w-full h-full"
        />
      </div>
    );
  }

  const initials = getInitials(name);
  return (
    <div
      style={{ width: px, height: px }}
      aria-label={`Avatar de ${name}`}
      className={`rounded-full bg-linear-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] border-2 border-white shadow-xs flex items-center justify-center text-white font-black uppercase select-none shrink-0 ${textSize} ${className}`}
    >
      {initials}
    </div>
  );
}

export default function Avatar({
  src,
  name,
  size = "md",
  className = "",
  frameKey,
}: AvatarProps) {
  const frameStyle = getFrameStyle(frameKey);

  if (frameStyle.key === "none") {
    return <BaseAvatar src={src} name={name} size={size} className={className} />;
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${frameStyle.wrapperClass}`}
    >
      <div
        className={`rounded-full overflow-hidden flex items-center justify-center ${frameStyle.innerClass}`}
      >
        <BaseAvatar src={src} name={name} size={size} className={className} />
      </div>
    </div>
  );
}

export { Avatar };
