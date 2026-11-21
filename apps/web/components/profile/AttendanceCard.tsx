import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { getMemberAttendancePercentageAction } from "../../app/actions/attendance-actions";

export interface AttendanceCardProps {
  memberId?: string;
  percentage?: number;
  present?: number;
  total?: number;
}

export function AttendanceSkeleton() {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs animate-pulse h-28" />
  );
}

export default async function AttendanceCard({
  memberId,
  percentage: initialPct,
  present: initialPresent,
  total: initialTotal,
}: AttendanceCardProps) {
  let stats = {
    percentage: initialPct ?? 0,
    present: initialPresent ?? 0,
    total: initialTotal ?? 0,
  };

  if (memberId && (initialPct === undefined || initialTotal === undefined)) {
    try {
      stats = await getMemberAttendancePercentageAction(memberId);
    } catch {
      stats = { percentage: 0, present: 0, total: 0 };
    }
  }

  const safePercentage = Number.isFinite(stats.percentage)
    ? Math.min(100, Math.max(0, Math.round(stats.percentage)))
    : 0;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-pink-50 text-[var(--brand-primary)]">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Asistencia a Entrenamientos
            </h3>
            <p className="text-[11px] text-slate-400">Sesiones y recursos asignados</p>
          </div>
        </div>
        <span
          className="text-2xl font-black"
          style={{ color: "var(--brand-primary)" }}
        >
          {safePercentage}%
        </span>
      </div>

      <div className="space-y-1">
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${safePercentage}%`,
              backgroundColor: "var(--brand-primary)",
            }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-bold text-slate-500 pt-1">
          <span>{stats.present} sesiones asistidas</span>
          <span>de {stats.total} asignadas</span>
        </div>
      </div>
    </div>
  );
}
