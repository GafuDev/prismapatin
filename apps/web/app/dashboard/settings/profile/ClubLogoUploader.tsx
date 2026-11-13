"use client";

import * as React from "react";
import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import Avatar from "../../../../components/ui/Avatar";
import { uploadClubLogoAction } from "../../../actions/club-logo-actions";
import { toastSuccess, toastError, confirmDanger } from "../../../../lib/confirm";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

interface ClubLogoUploaderProps {
  currentLogoUrl?: string | null;
  clubName: string;
}

export default function ClubLogoUploader({
  currentLogoUrl,
  clubName,
}: ClubLogoUploaderProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toastError("La imagen debe ser menor a 2MB");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadClubLogoAction(formData);
      if (result.success) {
        toastSuccess("Logo del club actualizado");
        router.refresh();
      } else {
        toastError("Error al subir el logo");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
  };

  const handleDelete = () => {
  startTransition(async () => {
    const confirmed = await confirmDanger({
      title: "¿Eliminar el logo del club?",
      text: "Esta acción quitará el logo institucional.",
    });
    if (!confirmed) return;
    toastError("Endpoint de eliminar logo pendiente para V2.9");
  });
};

  return (
    <div className="flex items-center gap-4">
      <Avatar src={currentLogoUrl} name={clubName} size="lg" />
      <div className="flex flex-col gap-1">
        <button
          type="button"
          disabled={isPending}
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-(--brand-primary)/10 text-(--brand-primary) text-sm font-bold hover:bg-(--brand-primary)/20 transition disabled:opacity-50"
        >
          <Camera className="w-4 h-4" />
          {isPending ? "Subiendo..." : "Cambiar foto"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        {currentLogoUrl && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="text-xs text-slate-400 hover:text-rose-500"
          >
            Eliminar logo
          </button>
        )}
      </div>
    </div>
  );
}