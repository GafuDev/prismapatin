import { CalendarCheck2, CheckCircle2, Clock3 } from "lucide-react";
import Card from "../../../components/ui/Card";
import { completeMissionAction, getMyMissions } from "../../actions/mission-actions";

export const dynamic = "force-dynamic";

const TYPE_LABELS = {
  DAILY: "Diaria",
  WEEKLY: "Semanal",
  SPECIAL: "Especial"
} as const;

export default async function MissionsPage() {
  const result = await getMyMissions();

  if (!result.success || !result.data) {
    return <p className="text-main-gray font-bold">No hay un perfil de patinadora vinculado.</p>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-3xl font-black text-main-black">Misiones</h2>
        <p className="text-sm font-medium text-main-gray">Objetivos para mantener tu constancia.</p>
      </div>

      {result.data.length === 0 ? (
        <Card className="p-8 text-center text-main-gray font-bold">No hay misiones activas.</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {result.data.map((mission) => (
            <Card key={mission.id} className="p-6">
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

                  {mission.completed ? (
                    <p className="flex items-center gap-2 text-sm font-bold text-main-gray">
                      <CheckCircle2 className="w-4 h-4 text-primary" /> Completada
                    </p>
                  ) : (
                    <form action={completeMissionAction}>
                      <input type="hidden" name="missionId" value={mission.id} />
                      <button type="submit" className="button primary min-h-10 px-5 text-sm">
                        <Clock3 className="w-4 h-4 mr-2" /> Completar
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
