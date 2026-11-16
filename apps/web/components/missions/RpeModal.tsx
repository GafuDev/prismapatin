"use client";

import * as React from "react";
import { useState } from "react";
import { X } from "lucide-react";

interface Props {
  onClose: () => void;
  onConfirm: (rpe: number | null) => void;
}

function RpeHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-black text-slate-900">¿Qué tan duro fue?</h2>
      <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600" aria-label="Cerrar">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

function RpeSlider({ rpe, onChange }: { rpe: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-3">
      <div className="text-center">
        <p className="text-5xl font-black" style={{ color: "var(--brand-primary)" }}>{rpe}</p>
        <p className="text-xs text-slate-400">de 10</p>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={rpe}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--brand-primary)]"
      />
      <div className="flex justify-between text-[10px] text-slate-400 font-bold">
        <span>Fácil</span>
        <span>Moderado</span>
        <span>Máximo</span>
      </div>
    </div>
  );
}

function RpeActions({ onSkip, onConfirm }: { onSkip: () => void; onConfirm: () => void }) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onSkip}
        className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
      >
        Saltar
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        Continuar
      </button>
    </div>
  );
}

export default function RpeModal({ onClose, onConfirm }: Props) {
  const [rpe, setRpe] = useState(5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-3xl shadow-xl max-w-sm w-full p-6 space-y-5">
        <RpeHeader onClose={onClose} />
        <p className="text-xs text-slate-500">Opcional. Ayuda a tu coach a ajustar la intensidad.</p>
        <RpeSlider rpe={rpe} onChange={setRpe} />
        <RpeActions onSkip={() => onConfirm(null)} onConfirm={() => onConfirm(rpe)} />
      </div>
    </div>
  );
}
