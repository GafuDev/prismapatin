"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Card from "../../../components/ui/Card";

export interface TimelineEvent {
  id: string;
  type: string;
  reason?: string | null;
  points: number;
  createdAt: Date | string;
}

interface ProgressTimelineProps {
  events: TimelineEvent[];
}

export function relativeDate(dateInput: Date | string): string {
  const date = new Date(dateInput);
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
  if (days > 0) return rtf.format(-days, "day");
  const hours = Math.floor(diff / 3600000);
  if (hours > 0) return rtf.format(-hours, "hour");
  return "hace un momento";
}

function getEventIcon(type: string): string {
  const normalized = type.toUpperCase();
  if (normalized.includes("MANUAL") || normalized.includes("COACH")) return "🏅";
  return "⚡";
}

export function TimelineSkeleton() {
  return (
    <Card className="p-6">
      <div className="space-y-4 animate-pulse">
        <div className="h-5 w-40 bg-brand-primary/10 rounded-md" />
        <div className="space-y-3 pt-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 items-center">
              <div className="w-8 h-8 rounded-full bg-slate-100" />
              <div className="flex-1 space-y-1">
                <div className="h-4 w-3/4 bg-slate-100 rounded-md" />
                <div className="h-3 w-1/4 bg-slate-50 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function ProgressTimeline({ events }: ProgressTimelineProps) {
  if (!events || events.length === 0) {
    return (
      <Card className="p-8 text-center text-slate-400">
        <span className="text-4xl block mb-2" role="img" aria-label="Bandera">
          🏁
        </span>
        <p className="font-bold text-slate-700">Tu historia comienza pronto</p>
        <p className="text-xs text-slate-400 mt-1">Completa misiones o asiste a clases para ganar XP.</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h3 className="text-lg font-black text-slate-900 tracking-tight mb-6">
        Línea de Tiempo de Progreso
      </h3>

      <div className="relative pl-6 space-y-6">
        <div
          className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-gradient-to-b from-brand-primary to-brand-secondary"
          aria-hidden
        />

        {events.map((ev, index) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 * index, duration: 0.4 }}
            viewport={{ once: true }}
            className="relative flex items-start gap-3"
          >
            <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-brand-primary border-2 border-white shadow-xs" />
            <div className="flex-1 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base" role="img" aria-label={ev.type}>
                    {getEventIcon(ev.type)}
                  </span>
                  <p className="text-sm font-black text-slate-800 truncate">
                    {ev.reason || "Puntos otorgados"}
                  </p>
                </div>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  {relativeDate(ev.createdAt)}
                </p>
              </div>

              <span className="text-sm font-black text-brand-primary whitespace-nowrap">
                +{ev.points} XP
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}

