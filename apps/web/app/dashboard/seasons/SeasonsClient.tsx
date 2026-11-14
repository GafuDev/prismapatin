"use client";

import { Award, CalendarDays, LockKeyhole } from "lucide-react";
import Card from "../../../components/ui/Card";
import MotionWrapper from "../../../components/ui/MotionWrapper";

interface Reward {
  id: string;
  name: string;
  requiredXp: number;
}

interface Season {
  id: string;
  name: string;
  description: string | null;
  startsAt: Date;
  endsAt: Date;
  xp: number;
  rewards: Reward[];
}

interface Props {
  result: { success: boolean; data: Season[] };
}

export default function SeasonsClient({ result }: Props) {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <MotionWrapper delay={0}>
        <div>
          <h2 className="text-3xl font-black text-main-black">Temporadas</h2>
          <p className="text-sm font-medium text-main-gray">
            Ciclos especiales y recompensas del club.
          </p>
        </div>
      </MotionWrapper>

      {!result.success || result.data.length === 0 ? (
        <Card className="p-8 text-center text-main-gray font-bold">
          No hay temporadas disponibles.
        </Card>
      ) : (
        <div className="space-y-5">
          {result.data.map((season, index) => (
            <MotionWrapper key={season.id} delay={index * 0.1} direction="up">
              <Card className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-black text-main-black">
                      {season.name}
                    </h3>
                    <p className="text-sm text-main-gray">{season.description}</p>
                    <p className="mt-2 flex items-center gap-2 text-xs font-bold text-main-gray" suppressHydrationWarning>
                      <CalendarDays className="w-4 h-4 text-secondary" />
                      {new Date(season.startsAt).toLocaleDateString("es-CL")} -{" "}
                      {new Date(season.endsAt).toLocaleDateString("es-CL")}
                    </p>
                  </div>
                  <p className="text-2xl font-black text-primary">{season.xp} XP</p>
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
                  {season.rewards.map((reward) => {
                    const unlocked = season.xp >= reward.requiredXp;
                    return (
                      <div key={reward.id} className="rounded-3xl bg-hero-pink p-4">
                        {unlocked ? (
                          <Award className="w-5 h-5 text-primary" />
                        ) : (
                          <LockKeyhole className="w-5 h-5 text-main-gray" />
                        )}
                        <p className="mt-2 font-black text-main-black">
                          {reward.name}
                        </p>
                        <p className="text-xs font-bold text-main-gray">
                          {reward.requiredXp} XP
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </MotionWrapper>
          ))}
        </div>
      )}
    </div>
  );
}

