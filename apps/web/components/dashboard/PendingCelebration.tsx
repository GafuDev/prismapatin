"use client";

import { useEffect, useRef } from "react";
import { celebrateLevelUp, celebrateBadge, celebrateStreak } from "../../lib/celebrate";
import { toastSuccess } from "../../lib/confirm";
import { consumeCelebrationAction } from "../../app/actions/celebration-actions";

type Payload = {
  levelUp?: number;
  badges?: string[];
  streak?: boolean;
  frames?: string[];
};

export function PendingCelebration({
  payload,
  memberId,
}: {
  payload: Payload | null;
  memberId?: string;
}) {
  const consumedRef = useRef(false);

  useEffect(() => {
    if (!payload || consumedRef.current) return;
    consumedRef.current = true;

    if (payload.levelUp) {
      celebrateLevelUp();
      void toastSuccess(`¡Subiste al nivel ${payload.levelUp}!`);
    }
    if (payload.badges?.length) {
      celebrateBadge();
      void toastSuccess("¡Nuevo logro desbloqueado!");
    }
    if (payload.frames?.length) {
      celebrateBadge();
      void toastSuccess("¡Nuevo marco desbloqueado!");
    }
    if (payload.streak) {
      celebrateStreak();
    }

    const timer = setTimeout(() => {
      void consumeCelebrationAction(memberId);
    }, 1500);

    return () => clearTimeout(timer);
  }, [payload, memberId]);

  return null;
}
