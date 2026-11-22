"use client";

import * as React from "react";
import { useEffect, useState, useTransition } from "react";
import { Check, Lock, Sparkles } from "lucide-react";
import Avatar from "../ui/Avatar";
import {
  getMemberFramesAction,
  equipFrameAction,
} from "../../app/actions/frame-actions";
import type { FrameInfo } from "../../app/actions/frame-actions";
import { toastSuccess, toastError } from "../../lib/confirm";

function FrameCard({
  frame,
  isPending,
  onEquip,
}: {
  frame: FrameInfo;
  isPending: boolean;
  onEquip: (id: string) => void;
}) {
  const getRequirement = () => {
    if (frame.isDefault) return null;
    if (frame.unlockLevel) return `Nv. ${frame.unlockLevel}`;
    if (frame.unlockBadge) return `Logro: ${frame.unlockBadge}`;
    return null;
  };

  const reqText = getRequirement();

  return (
    <div
      className={`relative flex flex-col items-center justify-between p-4 rounded-2xl border text-center transition-all ${
        frame.isEquipped
          ? "border-pink-500 bg-pink-50/50 shadow-xs"
          : frame.isUnlocked
            ? "border-slate-200 bg-white hover:border-slate-300"
            : "border-slate-100 bg-slate-50/60 opacity-60"
      }`}
    >
      <div className="py-2">
        <Avatar name="Patin" size="md" frameKey={frame.styleKey} />
      </div>

      <div className="mt-2 space-y-1 w-full">
        <p className="text-xs font-black text-slate-800 truncate">{frame.name}</p>
        {reqText && (
          <p className="text-[10px] font-bold text-slate-400 truncate">{reqText}</p>
        )}
      </div>

      <div className="mt-3 w-full">
        {frame.isEquipped ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-black text-pink-600 bg-pink-100/80 px-2.5 py-1 rounded-full">
            <Check className="w-3 h-3" /> Equipado
          </span>
        ) : frame.isUnlocked ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onEquip(frame.id)}
            className="w-full text-xs font-black text-white bg-slate-900 hover:bg-slate-800 py-1.5 px-3 rounded-xl transition-all cursor-pointer disabled:opacity-50"
          >
            Equipar
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
            <Lock className="w-3 h-3" /> Bloqueado
          </span>
        )}
      </div>
    </div>
  );
}

export default function FrameSelector() {
  const [frames, setFrames] = useState<FrameInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const loadFrames = async () => {
    try {
      const res = await getMemberFramesAction();
      if (res.success && res.data) {
        setFrames(res.data.frames);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadFrames();
  }, []);

  const handleEquip = (frameId: string) => {
    startTransition(async () => {
      const res = await equipFrameAction(frameId);
      if (res.success) {
        setFrames((prev) =>
          prev.map((f) => ({
            ...f,
            isEquipped: f.id === frameId,
          }))
        );
        await toastSuccess("¡Marco equipado correctamente!");
      } else {
        await toastError(res.error || "No se pudo equipar el marco");
      }
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-4 animate-pulse">
        <div className="h-5 bg-slate-100 rounded-md w-1/3" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-50 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-4">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-pink-50 text-pink-500">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-black text-slate-900 tracking-tight">
            Marcos de Avatar
          </h2>
          <p className="text-xs text-slate-400">
            Personaliza tu avatar con marcos desbloqueados por nivel y logros
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {frames.map((frame) => (
          <FrameCard
            key={frame.id}
            frame={frame}
            isPending={isPending}
            onEquip={handleEquip}
          />
        ))}
      </div>
    </div>
  );
}
