"use client";

import { Medal, Trophy } from "lucide-react";
import Card from "../../../components/ui/Card";
import MotionWrapper from "../../../components/ui/MotionWrapper";

interface RankEntry {
  position: number;
  member: { id: string; firstName: string; lastName: string };
  xp: number;
  level: number;
}

interface Props {
  result: { success: boolean; data: RankEntry[] };
}

export default function RankingList({ result }: Props) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <MotionWrapper delay={0}>
        <div>
          <h2 className="text-3xl font-black text-main-black">Ranking del club</h2>
          <p className="text-sm font-medium text-main-gray">
            Top 10 por XP total acumulada.
          </p>
        </div>
      </MotionWrapper>

      {!result.success || result.data.length === 0 ? (
        <Card className="p-8 text-center text-main-gray font-bold">
          Aun no hay XP registrada.
        </Card>
      ) : (
        <div className="space-y-3">
          {result.data.map(({ position, member, xp, level }, index) => {
            const initials =
              `${member.firstName[0]}${member.lastName[0]}`.toUpperCase();
            return (
              <MotionWrapper key={member.id} delay={index * 0.06} direction="left">
                <Card className="p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 text-center text-xl font-black text-secondary">
                      {position <= 3 ? (
                        <Medal className="mx-auto text-primary" />
                      ) : (
                        position
                      )}
                    </div>
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-black">
                      {initials}
                    </div>
                    <div className="flex-1">
                      <p className="font-black text-main-black">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-xs font-bold text-main-gray">
                        Nivel {level}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-black text-primary">
                      <Trophy className="w-4 h-4" />
                      {xp.toLocaleString("es-CL")} XP
                    </div>
                  </div>
                </Card>
              </MotionWrapper>
            );
          })}
        </div>
      )}
    </div>
  );
}

