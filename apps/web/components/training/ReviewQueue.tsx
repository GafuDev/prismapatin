"use client";

import * as React from "react";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, CheckCircle2, MessageSquare, ExternalLink } from "lucide-react";
import { reviewMissionProofAction } from "../../app/actions/mission-proof-actions";
import { toastSuccess, toastInfo, toastError } from "../../lib/confirm";
import Swal from "sweetalert2";

export interface ReviewItem {
  id: string;
  proofUrl: string | null;
  proofNote: string | null;
  totalSeconds: number | null;
  finishedAt: string | null;
  member: {
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  };
  mission: {
    name: string;
    xpReward: number;
  };
}

interface Props {
  items: ReviewItem[];
}

function EmptyQueueState() {
  return (
    <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 space-y-3">
      <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
      <h3 className="text-lg font-black text-slate-800">¡Todo al día!</h3>
      <p className="text-sm text-slate-500">No hay evidencias pendientes de revisión por los coaches.</p>
    </div>
  );
}

async function askRejectionReason(): Promise<string | null> {
  const result = await Swal.fire({
    title: "¿Rechazar evidencia?",
    text: "Escribe la razón para que el deportista pueda corregirla:",
    input: "textarea",
    inputPlaceholder: "Ej: La foto está borrosa / Falta completar la última serie",
    showCancelButton: true,
    confirmButtonText: "Rechazar",
    cancelButtonText: "Cancelar",
    buttonsStyling: false,
    customClass: {
      confirmButton: "px-5 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm",
      cancelButton: "px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm ml-2",
    },
    inputValidator: (value) => {
      if (!value || !value.trim()) return "Debes ingresar una razón";
      return null;
    },
  });
  return result.isConfirmed && typeof result.value === "string" ? result.value.trim() : null;
}

function ReviewCardHeader({ item }: { item: ReviewItem }) {
  const fullName = `${item.member.firstName} ${item.member.lastName}`;
  return (
    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
      <div className="flex items-center gap-3">
        {item.member.avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={item.member.avatarUrl} alt={fullName} className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] font-black flex items-center justify-center text-sm">
            {item.member.firstName.charAt(0)}
          </div>
        )}
        <div>
          <h4 className="text-sm font-black text-slate-900">{fullName}</h4>
          <p className="text-xs text-slate-500">{item.mission.name}</p>
        </div>
      </div>
      <span className="text-xs font-black text-[var(--brand-primary)] bg-pink-50 px-2.5 py-1 rounded-full">
        +{item.mission.xpReward} XP
      </span>
    </div>
  );
}

function ProofImagePreview({ url }: { url: string | null }) {
  if (!url) return null;
  return (
    <div className="relative group rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Evidencia" className="w-full max-h-72 object-contain mx-auto" />
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-2 right-2 p-2 rounded-xl bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Abrir imagen completa"
      >
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}

function ReviewCardActions({
  isPending,
  onApprove,
  onReject,
}: {
  isPending: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <div className="flex gap-2 pt-2 border-t border-slate-100">
      <button
        type="button"
        disabled={isPending}
        onClick={onReject}
        className="flex-1 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
      >
        <X className="w-4 h-4" /> Rechazar
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={onApprove}
        className="flex-1 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-sm"
      >
        <Check className="w-4 h-4" /> Aprobar y otorgar XP
      </button>
    </div>
  );
}

function ReviewCard({
  item,
  isPending,
  onApprove,
  onReject,
}: {
  item: ReviewItem;
  isPending: boolean;
  onApprove: (id: string, name: string) => void;
  onReject: (id: string, name: string) => void;
}) {
  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
      <ReviewCardHeader item={item} />
      <ProofImagePreview url={item.proofUrl} />
      {item.proofNote && (
        <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
          <MessageSquare className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="italic">{item.proofNote}</p>
        </div>
      )}
      <ReviewCardActions
        isPending={isPending}
        onApprove={() => onApprove(item.id, item.mission.name)}
        onReject={() => onReject(item.id, item.mission.name)}
      />
    </div>
  );
}

export default function ReviewQueue({ items }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleApprove(id: string, name: string) {
    startTransition(async () => {
      const res = await reviewMissionProofAction(id, true);
      if (res.success) {
        toastSuccess(`Misión "${name}" aprobada`);
        router.refresh();
      } else {
        toastError(res.error);
      }
    });
  }

  function handleReject(id: string, name: string) {
    startTransition(async () => {
      const note = await askRejectionReason();
      if (!note) return;
      const res = await reviewMissionProofAction(id, false, note);
      if (res.success) {
        toastInfo(`Evidencia de "${name}" rechazada`);
        router.refresh();
      } else {
        toastError(res.error);
      }
    });
  }

  if (items.length === 0) return <EmptyQueueState />;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {items.map((item) => (
        <ReviewCard
          key={item.id}
          item={item}
          isPending={isPending}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      ))}
    </div>
  );
}
