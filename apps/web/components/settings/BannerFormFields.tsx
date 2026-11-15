"use client";

import * as React from "react";

export const PRESET_COLORS = ["#F472B6", "#A78BFA", "#FBBF24", "#0EA5E9", "#10B981", "#EF4444"] as const;
export const PRESET_ICONS = ["📢", "🏆", "⛸️", "🎉", "⚠️", "📅"] as const;
export const DEFAULT_COLOR = "#F472B6";
export const DEFAULT_ICON = "📢";

interface BannerFormFieldsProps {
  title: string;
  setTitle: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  ctaLabel: string;
  setCtaLabel: (v: string) => void;
  ctaUrl: string;
  setCtaUrl: (v: string) => void;
  color: string;
  setColor: (v: string) => void;
  icon: string;
  setIcon: (v: string) => void;
}

function TitleAndDescInputs({
  title,
  setTitle,
  description,
  setDescription,
}: Pick<BannerFormFieldsProps, "title" | "setTitle" | "description" | "setDescription">) {
  return (
    <>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Título</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Nuevo horario de entrenamientos"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold"
          maxLength={200}
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Descripción corta</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalle o instrucción breve para las familias"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
          rows={2}
          maxLength={500}
        />
      </div>
    </>
  );
}

function CtaInputs({
  ctaLabel,
  setCtaLabel,
  ctaUrl,
  setCtaUrl,
}: Pick<BannerFormFieldsProps, "ctaLabel" | "setCtaLabel" | "ctaUrl" | "setCtaUrl">) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Texto botón (CTA)</label>
        <input
          type="text"
          value={ctaLabel}
          onChange={(e) => setCtaLabel(e.target.value)}
          placeholder="Ej: Ver detalles"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Enlace botón (URL)</label>
        <input
          type="url"
          value={ctaUrl}
          onChange={(e) => setCtaUrl(e.target.value)}
          placeholder="https://..."
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
      </div>
    </div>
  );
}

function ColorAndIconPickers({
  color,
  setColor,
  icon,
  setIcon,
}: Pick<BannerFormFieldsProps, "color" | "setColor" | "icon" | "setIcon">) {
  return (
    <>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-2">Color de fondo</label>
        <div className="flex gap-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-xl border-2 cursor-pointer transition-all ${
                color === c ? "border-slate-800 scale-110" : "border-transparent"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-2">Icono emoji</label>
        <div className="flex gap-2">
          {PRESET_ICONS.map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIcon(i)}
              className={`w-8 h-8 rounded-xl text-lg flex items-center justify-center cursor-pointer border ${
                icon === i ? "border-slate-800 bg-slate-100" : "border-slate-200"
              }`}
            >
              {i}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export default function BannerFormFields(props: BannerFormFieldsProps) {
  return (
    <div className="space-y-4">
      <TitleAndDescInputs
        title={props.title}
        setTitle={props.setTitle}
        description={props.description}
        setDescription={props.setDescription}
      />
      <CtaInputs
        ctaLabel={props.ctaLabel}
        setCtaLabel={props.setCtaLabel}
        ctaUrl={props.ctaUrl}
        setCtaUrl={props.setCtaUrl}
      />
      <ColorAndIconPickers
        color={props.color}
        setColor={props.setColor}
        icon={props.icon}
        setIcon={props.setIcon}
      />
    </div>
  );
}
