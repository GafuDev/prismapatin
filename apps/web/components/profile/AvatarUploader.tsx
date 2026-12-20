"use client";

import * as React from "react";
import { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Trash2 } from "lucide-react";
import Avatar from "../ui/Avatar";
import { uploadAvatarAction, removeAvatarAction } from "../../app/actions/avatar-actions";
import { confirmDanger, toastSuccess, toastError } from "../../lib/confirm";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

export interface AvatarUploaderProps {
  currentAvatarUrl?: string | null;
  memberName: string;
  memberId?: string;
  frameKey?: string | null;
}

export default function AvatarUploader({
  currentAvatarUrl,
  memberName,
  memberId,
  frameKey,
}: AvatarUploaderProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  React.useEffect(() => {
    setPreviewUrl(null);
  }, [currentAvatarUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      void toastError("La imagen no debe superar los 2MB");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    startTransition(async () => {
      const formData = new FormData();
      formData.append("file", file);
      if (memberId) formData.append("memberId", memberId);

      const res = await uploadAvatarAction(formData);
      if (res.success) {
        await toastSuccess("Avatar actualizado");
        router.refresh();
      } else {
        setPreviewUrl(null);
        await toastError("Error al procesar el avatar");
      }
    });
  };

  const handleRemove = async () => {
    const ok = await confirmDanger({
      title: "¿Eliminar foto de perfil?",
      text: "Se mostrarán tus iniciales en su lugar.",
      confirmButtonText: "Sí, eliminar",
    });
    if (!ok) return;

    startTransition(async () => {
      const res = await removeAvatarAction(memberId);
      if (res.success) {
        setPreviewUrl(null);
        await toastSuccess("Foto eliminada");
        router.refresh();
      } else {
        await toastError("Error al eliminar la foto");
      }
    });
  };

  const displayAvatar = previewUrl || currentAvatarUrl;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <div className={isPending ? "animate-pulse ring-4 ring-pink-400 rounded-full" : ""}>
          <Avatar src={displayAvatar} name={memberName} size="2xl" frameKey={frameKey} />
        </div>
        <button
          type="button"
          disabled={isPending}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Cambiar foto de perfil"
          className="absolute bottom-1 right-1 p-2.5 rounded-full bg-pink-500 hover:bg-pink-600 text-white shadow-md transition-transform hover:scale-110 cursor-pointer disabled:opacity-50"
        >
          <Camera className="w-4 h-4" />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => fileInputRef.current?.click()}
          className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline cursor-pointer disabled:opacity-50"
        >
          {displayAvatar ? "Cambiar foto" : "Subir foto"}
        </button>

        {displayAvatar && (
          <>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              disabled={isPending}
              onClick={handleRemove}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

