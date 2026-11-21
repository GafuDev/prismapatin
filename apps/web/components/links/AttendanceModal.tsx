"use client";

import * as React from "react";
import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X, CheckCircle, Clock } from "lucide-react";
import {
  getAttendanceForLinkAction,
  markAttendanceBatchAction,
} from "../../app/actions/link-actions";
import { toastSuccess, toastError } from "../../lib/confirm";

interface AttendanceRecord {
  memberId: string;
  memberName: string;
  status: "PRESENT" | "ABSENT" | "JUSTIFIED";
}

interface AttendanceModalProps {
  linkId: string;
  linkTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export function AttendanceModal({
  linkId,
  linkTitle,
  isOpen,
  onClose,
}: AttendanceModalProps) {
  const router = useRouter();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    void getAttendanceForLinkAction(linkId).then((data) => {
      setRecords(
        data.map((item) => ({
          memberId: item.memberId,
          memberName: item.memberName,
          status: (item.status as "PRESENT" | "ABSENT" | "JUSTIFIED") ?? "PRESENT",
        }))
      );
      setLoading(false);
    });
  }, [isOpen, linkId]);

  if (!isOpen) return null;

  const handleStatusChange = (
    memberId: string,
    status: "PRESENT" | "ABSENT" | "JUSTIFIED"
  ) => {
    setRecords((prev) =>
      prev.map((r) => (r.memberId === memberId ? { ...r, status } : r))
    );
  };

  const handleSave = () => {
    startTransition(async () => {
      const res = await markAttendanceBatchAction(linkId, records);
      if (res?.success) {
        toastSuccess("Asistencia guardada");
        onClose();
        router.refresh();
      } else {
        toastError("Error al guardar asistencia");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-black text-slate-900">Tomar Asistencia</h3>
            <p className="text-xs text-slate-500 truncate max-w-xs">{linkTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 py-1 pr-1">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 animate-spin" /> Cargando lista...
            </div>
          ) : records.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No hay deportistas en la audiencia de este enlace.
            </p>
          ) : (
            records.map((r) => (
              <div
                key={r.memberId}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
              >
                <span className="font-bold text-slate-800">{r.memberName}</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`att-${r.memberId}`}
                      checked={r.status === "PRESENT"}
                      onChange={() => handleStatusChange(r.memberId, "PRESENT")}
                      className="text-emerald-500 focus:ring-emerald-500"
                    />
                    <span className="text-[11px] font-semibold text-emerald-700">Presente</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`att-${r.memberId}`}
                      checked={r.status === "ABSENT"}
                      onChange={() => handleStatusChange(r.memberId, "ABSENT")}
                      className="text-rose-500 focus:ring-rose-500"
                    />
                    <span className="text-[11px] font-semibold text-rose-700">Ausente</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name={`att-${r.memberId}`}
                      checked={r.status === "JUSTIFIED"}
                      onChange={() => handleStatusChange(r.memberId, "JUSTIFIED")}
                      className="text-amber-500 focus:ring-amber-500"
                    />
                    <span className="text-[11px] font-semibold text-amber-700">Justificada</span>
                  </label>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 rounded-xl hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isPending || loading || records.length === 0}
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white rounded-xl shadow-xs disabled:opacity-50"
            style={{ background: "var(--brand-primary, #F472B6)" }}
          >
            <CheckCircle className="w-4 h-4" /> Guardar Asistencia
          </button>
        </div>
      </div>
    </div>
  );
}
