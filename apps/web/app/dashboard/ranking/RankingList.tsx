"use client";

import * as React from "react";
import { Medal, Trophy } from "lucide-react";
import Card from "../../../components/ui/Card";
import MotionWrapper from "../../../components/ui/MotionWrapper";
import Avatar from "../../../components/ui/Avatar";
import Podium from "./Podium";

export interface RankEntry {
  position: number;
  member: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    equippedFrame?: { styleKey: string } | null;
  };
  xp: number;
  level: number;
}

interface Props {
  result: { success: boolean; data: RankEntry[] };
}

function RankingItem({ entry, index }: { entry: RankEntry; index: number }) {
  const { position, member, xp, level } = entry;
  const fullName = `${member.firstName} ${member.lastName}`;

  return (
    <MotionWrapper key={member.id} delay={index * 0.05} direction="left">
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <div className="w-10 text-center text-xl font-black text-secondary">
            {position <= 3 ? (
              <Medal className="mx-auto text-primary" />
            ) : (
              position
            )}
          </div>
          <Avatar
            src={member.avatarUrl}
            name={fullName}
            size="md"
            frameKey={member.equippedFrame?.styleKey}
          />
          <div className="flex-1 min-w-0">
            <p className="font-black text-main-black truncate">{fullName}</p>
            <p className="text-xs font-bold text-main-gray">Nivel {level}</p>
          </div>
          <div className="flex items-center gap-2 font-black text-primary shrink-0">
            <Trophy className="w-4 h-4" />
            {xp.toLocaleString("es-CL")} XP
          </div>
        </div>
      </Card>
    </MotionWrapper>
  );
}

export default function RankingList({ result }: Props) {
  if (!result.success || result.data.length === 0) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <h2 className="text-3xl font-black text-main-black">Ranking del club</h2>
        <Card className="p-8 text-center text-main-gray font-bold">
          Aún no hay XP registrada.
        </Card>
      </div>
    );
  }

  const hasPodium = result.data.length >= 3;
  const podiumMembers = hasPodium
    ? result.data.slice(0, 3).map((m, i) => ({ ...m, position: (i + 1) as 1 | 2 | 3 }))
    : [];
  const listMembers = hasPodium ? result.data.slice(3) : result.data;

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

      {hasPodium && <Podium members={podiumMembers} />}

      <div className="space-y-3">
        {listMembers.map((entry, index) => (
          <RankingItem key={entry.member.id} entry={entry} index={index} />
        ))}
      </div>
    </div>
  );
}
