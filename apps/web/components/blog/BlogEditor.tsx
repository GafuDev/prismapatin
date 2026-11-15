"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createPostAction, updatePostAction } from "../../app/actions/blog-actions";
import { toastSuccess, toastError } from "../../lib/confirm";

const COVER_COLORS = ["#F472B6", "#A78BFA", "#FBBF24", "#0EA5E9", "#10B981", "#EF4444"] as const;
const DEFAULT_COVER_COLOR = "#F472B6";

export interface BlogEditorProps {
  initial?: {
    id: string;
    title: string;
    excerpt: string | null;
    content: string;
    coverColor: string | null;
  };
}

function ColorPicker({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (color: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-bold text-slate-600 block mb-2">Color de portada</label>
      <div className="flex gap-2">
        {COVER_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onSelect(color)}
            className={`w-10 h-10 rounded-xl border-2 transition-all cursor-pointer ${
              selected === color ? "border-slate-800 scale-110" : "border-transparent"
            }`}
            style={{ backgroundColor: color }}
            aria-label={`Color ${color}`}
          />
        ))}
      </div>
    </div>
  );
}

function TitleAndExcerptInputs({
  title,
  setTitle,
  excerpt,
  setExcerpt,
}: {
  title: string;
  setTitle: (v: string) => void;
  excerpt: string;
  setExcerpt: (v: string) => void;
}) {
  return (
    <>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Título</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Ej: Inscripciones abiertas temporada 2026"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
        />
      </div>
      <div>
        <label className="text-xs font-bold text-slate-600 block mb-1">Resumen (opcional)</label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          maxLength={300}
          rows={2}
          placeholder="Una frase que resuma el post"
          className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <p className="text-[10px] text-slate-400 mt-1">{excerpt.length}/300</p>
      </div>
    </>
  );
}

function ContentTextarea({
  content,
  setContent,
}: {
  content: string;
  setContent: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs font-bold text-slate-600 block mb-1">
        Contenido (texto plano, saltos de línea respetados)
      </label>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={12}
        placeholder="Escribe aquí el contenido del post…"
        className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm font-mono"
      />
      <p className="text-[10px] text-slate-400 mt-1">
        {content.length} caracteres · se renderiza como texto plano
      </p>
    </div>
  );
}

function EditorActions({
  isPending,
  isEdit,
  onSubmit,
}: {
  isPending: boolean;
  isEdit: boolean;
  onSubmit: () => void;
}) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <Link
        href="/dashboard/blog"
        className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
      >
        Cancelar
      </Link>
      <button
        type="button"
        onClick={onSubmit}
        disabled={isPending}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 cursor-pointer"
        style={{ backgroundColor: "var(--brand-primary)" }}
      >
        <Save className="w-4 h-4" />
        {isPending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear post"}
      </button>
    </div>
  );
}

export default function BlogEditor({ initial }: BlogEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [coverColor, setCoverColor] = useState<string>(initial?.coverColor ?? DEFAULT_COVER_COLOR);

  const handleSubmit = () => {
    if (title.length < 3) return void toastError("El título debe tener al menos 3 caracteres");
    if (content.length < 10) return void toastError("El contenido debe tener al menos 10 caracteres");

    startTransition(async () => {
      const input = { title, excerpt, content, coverColor };
      const res = initial
        ? await updatePostAction(initial.id, input)
        : await createPostAction(input);
      if (res.success) {
        toastSuccess(initial ? "Post actualizado" : "Post creado");
        router.push("/dashboard/blog");
        router.refresh();
      } else {
        toastError("Error al guardar");
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/blog" className="p-2 rounded-xl hover:bg-slate-100" aria-label="Volver">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-black text-slate-900">{initial ? "Editar post" : "Nuevo post"}</h1>
      </div>
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <TitleAndExcerptInputs title={title} setTitle={setTitle} excerpt={excerpt} setExcerpt={setExcerpt} />
        <ColorPicker selected={coverColor} onSelect={setCoverColor} />
        <ContentTextarea content={content} setContent={setContent} />
        <EditorActions isPending={isPending} isEdit={Boolean(initial)} onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
