"use client";

import * as React from "react";
import { useTransition, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck2, CheckCircle2, Clock3, Play, Sparkles, Upload } from "lucide-react";
import Card from "../../../components/ui/Card";
import MotionWrapper from "../../../components/ui/MotionWrapper";
import { completeMissionAction } from "../../actions/mission-actions";
import { startMissionAction } from "../../actions/mission-runner-actions";
import MissionRunner, { type RunnerExercise } from "../../../components/missions/MissionRunner";
import MissionProofModal from "../../../components/missions/MissionProofModal";
import { celebrateLevelUp, celebrateBadge } from "../../../lib/celebrate";
import { toastSuccess, toastError } from "../../../lib/confirm";

const TYPE_LABELS = {
  DAILY: "Diaria",
  WEEKLY: "Semanal",
  SPECIAL: "Especial",
} as const;

interface Mission {
  id: string;
  name: string;
  description: string | null;
  type: keyof typeof TYPE_LABELS;
  xpReward: number;
  completed: boolean;
  exerciseCount?: number;
  durationMinutes?: number | null;
  exercisesFormatted?: RunnerExercise[];
  memberMissionId?: string | null;
  proofStatus?: string | null;
  proofUrl?: string | null;
  reviewNote?: string | null;
}

interface Props {
  missions: Mission[];
}

type RunnerState = {
  memberMissionId: string;
  missionName: string;
  durationMinutes: number | null;
  exercises: RunnerExercise[];
  startedAtISO: string;
  resumeSeconds: number;
  resumeCompleted: Array<{ exerciseId: string; setIndex: number }>;
};

function MissionStatusBadge({ proofStatus }: { proofStatus?: string | null }) {
  const label = proofStatus === "APPROVED" ? "Aprobada" : "Completada";
  return (
    <p className="flex items-center gap-2 text-sm font-bold text-main-gray">
      <CheckCircle2 className="w-4 h-4 text-primary" /> {label}
    </p>
  );
}

function ProofPendingOrRejected({
  mission,
  onOpenProof,
}: {
  mission: Mission;
  onOpenProof: (id: string, name: string) => void;
}) {
  if (mission.proofStatus === "SUBMITTED") {
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200">
        ⏳ En revisión
      </span>
    );
  }
  const isRejected = mission.proofStatus === "REJECTED";
  return (
    <div className="space-y-1.5">
      {isRejected && <p className="text-xs font-bold text-rose-600">❌ Evidencia rechazada</p>}
      {isRejected && mission.reviewNote && <p className="text-xs text-slate-500 italic">"{mission.reviewNote}"</p>}
      <button
        type="button"
        onClick={() => onOpenProof(mission.memberMissionId!, mission.name)}
        className="button primary min-h-9 px-4 text-xs flex items-center gap-1.5"
      >
        <Upload className="w-3.5 h-3.5" />
        {isRejected ? "Reenviar evidencia" : "Subir evidencia"}
      </button>
    </div>
  );
}

function StartButton({ onStart }: { onStart: () => void }) {
  return (
    <button
      type="button"
      onClick={onStart}
      className="button primary min-h-10 px-5 text-sm flex items-center gap-2"
    >
      <Play className="w-4 h-4" />
      Iniciar misión
    </button>
  );
}

function CompleteButton({
  isPending,
  onComplete,
}: {
  isPending: boolean;
  onComplete: () => void;
}) {
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={onComplete}
      className="button primary min-h-10 px-5 text-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
    >
      <Clock3 className="w-4 h-4" />
      {isPending ? "Procesando…" : "Completar"}
    </button>
  );
}

function MissionButton({
  hasExercises,
  isPending,
  onStart,
  onComplete,
}: {
  hasExercises: boolean;
  isPending: boolean;
  onStart: () => void;
  onComplete: () => void;
}) {
  if (hasExercises) return <StartButton onStart={onStart} />;
  return <CompleteButton isPending={isPending} onComplete={onComplete} />;
}

export default function MissionsClient({ missions }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [claimedId, setClaimedId] = useState<string | null>(null);
  const [localMissions, setLocalMissions] = useState(missions);
  const [runnerState, setRunnerState] = useState<RunnerState | null>(null);
  const [proofModal, setProofModal] = useState<{ memberMissionId: string; missionName: string } | null>(null);

  useEffect(() => {
    setLocalMissions(missions);
  }, [missions]);

  function handleComplete(missionId: string) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("missionId", missionId);
      const res = await completeMissionAction(fd);

      if (res?.levelUp) {
        celebrateLevelUp();
        void toastSuccess(`¡Subiste al nivel ${res.newLevel ?? ""}!`);
      } else if (res?.badgesAwarded?.length) {
        celebrateBadge();
        void toastSuccess("¡Nuevo logro desbloqueado!");
      } else if (res?.success) {
        void toastSuccess("¡Misión completada!");
      }

      setClaimedId(missionId);
      setLocalMissions((prev) =>
        prev.map((m) => (m.id === missionId ? { ...m, completed: true } : m))
      );

      setTimeout(() => {
        startTransition(() => {
          router.refresh();
        });
        setClaimedId(null);
      }, 2500);
    });
  }

  async function handleStart(mission: Mission) {
    const result = await startMissionAction(mission.id);
    if (!result.success) {
      toastError(result.error ?? "Error al iniciar misión");
      return;
    }
    setRunnerState({
      memberMissionId: result.memberMissionId!,
      missionName: mission.name,
      durationMinutes: mission.durationMinutes ?? null,
      exercises: mission.exercisesFormatted ?? [],
      startedAtISO: result.resumeData?.startedAt ?? new Date().toISOString(),
      resumeSeconds: result.resumeData?.totalSeconds ?? 0,
      resumeCompleted: result.resumeData?.seriesCompleted ?? [],
    });
    router.refresh();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <MotionWrapper delay={0}>
        <div>
          <h2 className="text-3xl font-black text-main-black">Misiones</h2>
          <p className="text-sm font-medium text-main-gray">Objetivos para mantener tu constancia.</p>
        </div>
      </MotionWrapper>

      {localMissions.length === 0 ? (
        <Card className="p-8 text-center text-main-gray font-bold">No hay misiones activas.</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {localMissions.map((mission, index) => (
            <MotionWrapper key={mission.id} delay={index * 0.08} direction="up">
              <Card className="p-6 relative overflow-hidden">
                {claimedId === mission.id && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-black animate-bounce pointer-events-none z-10">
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
                        <span className="text-sm font-black text-primary">+{mission.xpReward} XP</span>
                      </div>
                      <h3 className="text-lg font-black text-main-black">{mission.name}</h3>
                      <p className="text-sm text-main-gray">{mission.description}</p>
                    </div>
                    {mission.completed || mission.proofStatus === "APPROVED" ? (
                      <MissionStatusBadge proofStatus={mission.proofStatus} />
                    ) : mission.proofStatus ? (
                      <ProofPendingOrRejected
                        mission={mission}
                        onOpenProof={(id, name) => setProofModal({ memberMissionId: id, missionName: name })}
                      />
                    ) : (
                      <MissionButton
                        hasExercises={Boolean(mission.exerciseCount && mission.exerciseCount > 0)}
                        isPending={isPending}
                        onStart={() => handleStart(mission)}
                        onComplete={() => handleComplete(mission.id)}
                      />
                    )}
                  </div>
                </div>
              </Card>
            </MotionWrapper>
          ))}
        </div>
      )}

      {runnerState && (
        <MissionRunner
          {...runnerState}
          onClose={() => {
            setRunnerState(null);
            router.refresh();
          }}
        />
      )}
      {proofModal && (
        <MissionProofModal
          memberMissionId={proofModal.memberMissionId}
          missionName={proofModal.missionName}
          onClose={() => setProofModal(null)}
          onSuccess={() => {
            setProofModal(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
