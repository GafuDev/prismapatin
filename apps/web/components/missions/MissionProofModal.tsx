"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X, Upload } from "lucide-react";
import { submitMissionProofAction } from "../../app/actions/mission-proof-actions";
import { toastSuccess, toastError } from "../../lib/confirm";
import { compressImage } from "../../lib/image-compress";

interface Props {
  memberMissionId: string;
  missionName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function validateProofFile(file: File): string | null {
  if (file.size > MAX_SIZE) return `La imagen supera 10MB (${(file.size / 1024 / 1024).toFixed(1)}MB). Comprime o toma una nueva foto.`;
  if (!ALLOWED_TYPES.includes(file.type)) return "Solo JPG, PNG o WebP";
  return null;
}

function ProofDropzone({
  preview,
  onFileChange,
}: {
  preview: string | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="block border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer hover:border-[var(--brand-primary)] transition-colors">
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={onFileChange}
        className="hidden"
      />
      {preview ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={preview} alt="Evidencia" className="w-full max-h-64 object-contain rounded-xl mx-auto" />
      ) : (
        <>
          <Upload className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-600 mt-2">Sube una foto</p>
          <p className="text-[10px] text-slate-400 mt-1">JPG, PNG o WebP · máx. 10MB</p>
        </>
      )}
    </label>
  );
}

function ProofNoteInput({ note, onChange }: { note: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs font-bold text-slate-600 block mb-1">Nota (opcional)</label>
      <textarea
        value={note}
        onChange={(e) => onChange(e.target.value)}
        maxLength={280}
        rows={2}
        placeholder="Ej: Lo practiqué con mi entrenadora el sábado"
        className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm"
      />
      <p className="text-[10px] text-slate-400 mt-1">{note.length}/280</p>
    </div>
  );
}

export default function MissionProofModal({ memberMissionId, missionName, onClose, onSuccess }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState("");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const errorMsg = validateProofFile(f);
    if (errorMsg) {
      toastError(errorMsg);
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function handleSubmit() {
    if (!file) { toastError("Sube una foto"); return; }
    startTransition(async () => {
      const compressed = await compressImage(file);
      const fd = new FormData();
      fd.append("file", compressed);
      if (note.trim()) fd.append("note", note.trim());

      const result = await submitMissionProofAction(memberMissionId, fd);
      if (result.success) {
        toastSuccess("Evidencia enviada. Esperando revisión.");
        router.refresh();
        onSuccess();
      } else {
        toastError("Error al enviar evidencia");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-3xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Enviar evidencia</p>
            <h2 className="text-lg font-black text-slate-900">{missionName}</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600" aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <ProofDropzone preview={preview} onFileChange={handleFile} />
          <ProofNoteInput note={note} onChange={setNote} />
        </div>

        <div className="p-5 border-t border-slate-100 flex gap-2 shrink-0">
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50">
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending || !file}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            {isPending ? "Procesando imagen…" : "Enviar al coach"}
          </button>
        </div>
      </div>
    </div>
  );
}
