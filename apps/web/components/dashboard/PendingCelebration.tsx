"use client";

import { useEffect } from "react";
import { celebrateLevelUp, celebrateBadge, celebrateStreak } from "../../lib/celebrate";
import { toastSuccess } from "../../lib/confirm";

type Payload = {
  levelUp?: number;
  badges?: string[];
  streak?: boolean;
};

export function PendingCelebration({ payload }: { payload: Payload | null }) {
  useEffect(() => {
    if (!payload) return;
    if (payload.levelUp) {
      celebrateLevelUp();
      void toastSuccess(`¡Subiste al nivel ${payload.levelUp}!`);
    }
    if (payload.badges?.length) {
      celebrateBadge();
      void toastSuccess("¡Nuevo logro desbloqueado!");
    }
    if (payload.streak) {
      celebrateStreak();
    }
  }, [payload]);

  return null;
}
