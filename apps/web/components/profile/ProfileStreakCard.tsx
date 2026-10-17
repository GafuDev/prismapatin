/**
 * ProfileStreakCard.tsx
 *
 * Muestra la racha actual calculada desde la actividad registrada.
 */

import { Flame } from "lucide-react";
import Card from "../ui/Card";

export default function ProfileStreakCard({ days }: { days: number }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-hero-pink flex items-center justify-center">
          <Flame className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-wider text-main-gray">
            Racha actual
          </p>
          <p className="text-2xl font-black text-main-black">
            {days} {days === 1 ? "dia" : "dias"}
          </p>
        </div>
      </div>
    </Card>
  );
}
