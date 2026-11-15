"use client";

import * as React from "react";
import { useTransition, useState } from "react";
import { CalendarCheck2, CheckCircle2, Clock3, Sparkles } from "lucide-react";
import Card from "../../../components/ui/Card";
import MotionWrapper from "../../../components/ui/MotionWrapper";
import { completeMissionAction } from "../../actions/mission-actions";
import { celebrateLevelUp, celebrateBadge } from "../../../lib/celebrate";

const TYPE_LABELS = {
  DAILY: "Diaria",
  WEEKLY: "Semanal",
  SPECIAL: "Especial"
} as const;

interface Mission {
  id: string;
  name: string;
  description: string | null;
  type: keyof typeof TYPE_LABELS;
  xpReward: number;
  completed: boolean;
  exerciseCount?: number;
}

interface Props {
  missions: Mission[];
}

export default function MissionsClient({ missions }: Props) {
  const [isPending, startTransition] = useTransition();
  const [claimedId, setClaimedId] = useState<string | null>(null);
  const [localMissions, setLocalMissions] = useState(missions);

  function handleComplete(missionId: string) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("missionId", missionId);
      const res = await completeMissionAction(fd);

      if (res?.levelUp) {
        celebrateLevelUp();
      } else if (res?.badgesAwarded && res.badgesAwarded.length > 0) {
        celebrateBadge();
      }

      // Feedback optimista: marcar como completada localmente
      setClaimedId(missionId);
      setLocalMissions((prev) =>
        prev.map((m) => (m.id === missionId ? { ...m, completed: true } : m))
      );
      // Limpiar indicador de feedback tras 2.5 s
      setTimeout(() => setClaimedId(null), 2500);
    });
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <MotionWrapper delay={0}>
        <div>
          <h2 className="text-3xl font-black text-main-black">Misiones</h2>
          <p className="text-sm font-medium text-main-gray">
            Objetivos para mantener tu constancia.
          </p>
        </div>
      </MotionWrapper>

      {localMissions.length === 0 ? (
        <Card className="p-8 text-center text-main-gray font-bold">
          No hay misiones activas.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {localMissions.map((mission, index) => (
            <MotionWrapper key={mission.id} delay={index * 0.08} direction="up">
              <Card className="p-6 relative overflow-hidden">
                {/* Microinteracción: badge +XP cuando se reclama */}
                {claimedId === mission.id && (
                  <div
                    className="absolute top-3 right-3 flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-black animate-bounce pointer-events-none z-10"
                    aria-live="polite"
                  >
                    <Sparkles className="w-3 h-3" />
                    +{mission.xpReward} XP ✓
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-hero-pink flex items-center justify-center text-primary">
                    {mission.completed ? <CheckCircle2 /> : <CalendarCheck2 />}
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[10px] font-black uppercase tracking-wider text-secondary">
                          {TYPE_LABELS[mission.type]}
                        </span>
                        <span className="text-sm font-black text-primary">
                          +{mission.xpReward} XP
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-main-black">
                        {mission.name}
                      </h3>
                      <p className="text-sm text-main-gray">{mission.description}</p>
                    </div>

                    {mission.completed ? (
                      <p className="flex items-center gap-2 text-sm font-bold text-main-gray">
                        <CheckCircle2 className="w-4 h-4 text-primary" /> Completada
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {Boolean(mission.exerciseCount && mission.exerciseCount > 0) && (
                          <span className="inline-block text-[11px] font-bold text-[var(--brand-primary)] bg-pink-50 px-2.5 py-0.5 rounded-full">
                            ⏱ Con timer (próximamente)
                          </span>
                        )}
                        <div>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleComplete(mission.id)}
                            className="button primary min-h-10 px-5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <Clock3 className="w-4 h-4 mr-2" />
                            {isPending ? "Procesando…" : "Completar"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </MotionWrapper>
          ))}
        </div>
      )}
    </div>
  );
}

