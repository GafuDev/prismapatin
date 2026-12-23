"use client";

import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { FastForward, Timer as TimerIcon } from "lucide-react";

export interface TimerProps {
  seconds: number;
  label?: string;
  onComplete: () => void;
  onSkip: () => void;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function Timer({ seconds, label, onComplete, onSkip }: TimerProps) {
  const [remaining, setRemaining] = useState(Math.max(0, Math.floor(seconds)));
  const doneRef = useRef(false);

  useEffect(() => {
    setRemaining(Math.max(0, Math.floor(seconds)));
    doneRef.current = false;
  }, [seconds, label]);

  useEffect(() => {
    if (remaining <= 0) {
      if (!doneRef.current) {
        doneRef.current = true;
        onComplete();
      }
      return;
    }
    const id = setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [remaining, onComplete]);

  const pct = seconds > 0 ? Math.max(0, Math.min(100, (remaining / seconds) * 100)) : 0;

  return (
    <div
      role="timer"
      aria-live="polite"
      className="mx-4 mt-3 rounded-2xl border-2 border-[var(--brand-primary,#F472B6)]/30 bg-[var(--brand-primary,#F472B6)]/5 p-4 flex items-center justify-between gap-4"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-primary,#F472B6)] uppercase tracking-wider">
          <TimerIcon className="w-4 h-4 shrink-0" />
          <span className="truncate">{label || "Descanso entre series"}</span>
        </div>
        <p className="text-4xl font-black tabular-nums text-slate-900">
          {formatCountdown(remaining)}
        </p>
        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary,#F472B6)] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (doneRef.current) return;
          doneRef.current = true;
          onSkip();
        }}
        className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shrink-0 cursor-pointer"
      >
        <FastForward className="w-4 h-4" />
        Saltar
      </button>
    </div>
  );
}
