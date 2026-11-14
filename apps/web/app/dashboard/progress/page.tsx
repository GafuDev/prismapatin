/**
 * /app/(dashboard)/progress/page.tsx
 *
 * Pantalla de Progreso Técnico — FASE 3 integrada.
 */
import * as React from "react";
import MotionWrapper from "../../../components/ui/MotionWrapper";
import { redirect } from "next/navigation";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { UserCircle2 } from "lucide-react";
import { getMemberProgress, getSkills } from "../../../app/actions/progress-actions";
import SkillProgressEditor from "../../../components/progress/SkillProgressEditor";
import type { Skill, Progress, Badge, MemberBadge } from "@repo/db";

// Dinamico para que siempre traiga la data mas reciente
export const dynamic = "force-dynamic";

// Nombres descriptivos para cada nivel técnico
const LEVEL_NAMES: Record<number, string> = {
  1: "Iniciación",
  2: "Intermedio",
  3: "Avanzado"
};

// Interfaz estricta para medallas asociadas al miembro
interface MemberBadgeWithDetails extends MemberBadge {
  badge: Badge;
}

export default async function ProgressPage() {
  const session = (await getServerSession(authOptions)) as Session | null;
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/progress");
  }

  // Determinamos si el usuario puede editar el progreso de otras deportistas
  const isCoach: boolean = ["COACH", "ADMIN", "OWNER"].includes(session.user.role ?? "");

  // Buscamos el miembro vinculado al usuario actual de forma defensiva
  const member = await prisma.member
    .findFirst({
      where: { userId: session.user.id },
      include: {
        badges: {
          include: { badge: true }
        }
      }
    })
    .catch(() => null);

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
          <UserCircle2 className="w-10 h-10 opacity-60" style={{ color: "var(--brand-primary)" }} />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Perfil de Atleta No Vinculado</h2>
        <p className="text-slate-400 max-w-md text-sm">
          Aún no tienes un perfil de deportista vinculado a tu cuenta. Contacta a tu coach para
          sincronizar tus avances.
        </p>
      </div>
    );
  }

  // Cargamos habilidades (del tenant) y el progreso de este miembro en paralelo
  const skillsResult = await getSkills();
  const progressResult = await getMemberProgress(member.id);

  if (!skillsResult?.success || !progressResult?.success) {
    return (
      <div className="p-8 text-center text-red-500 font-bold bg-red-50 rounded-[2rem] border border-red-100">
        Error al cargar los datos de progreso técnico. Por favor, intente de nuevo.
      </div>
    );
  }

  const skills: Skill[] = skillsResult.data ?? [];
  const progress: (Progress & { skill: Skill })[] = progressResult.data ?? [];

  // Obtenemos los niveles únicos de las skills tipando explícitamente el callback
  const levels: number[] = Array.from(new Set(skills.map((s: Skill) => s.level))).sort(
    (a: number, b: number) => a - b
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto p-4 md:p-0">
      {/* Cabecera de la sección */}
      <div className="space-y-1">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
          Progreso de {member.firstName}
        </h2>
        <p className="text-slate-400 font-medium text-sm">
          {isCoach
            ? "Como coach puedes editar el avance en cada habilidad. Los cambios activan el sistema de puntos automáticamente."
            : "Aquí ves tu avance técnico por habilidades y niveles."}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Columna principal: skills agrupadas por nivel */}
        <div className="lg:col-span-2 space-y-6">
          {levels.length === 0 && (
            <div className="bg-white rounded-[2rem] border-2 border-dashed border-slate-100 p-10 text-center text-slate-400 text-sm italic">
              No hay habilidades configuradas para este club aún.
            </div>
          )}

          {levels.map((lvl: number) => {
            const levelSkills: Skill[] = skills.filter((s: Skill) => s.level === lvl);
            const levelName: string = LEVEL_NAMES[lvl] ?? `Nivel ${lvl}`;

            // Calculamos si el nivel está completamente terminado
            const levelProgress: number[] = levelSkills.map((ls: Skill) => {
              const matchedProgress = progress.find((p) => p.skillId === ls.id);
              return matchedProgress?.score ?? 0;
            });
            const isLevelComplete: boolean =
              levelSkills.length > 0 && levelProgress.every((score: number) => score === 100);

            // Sanitización del nivel para el render seguro en JSX (Rule 1)
            const safeLvlDisplay =
              typeof lvl === "number" || typeof lvl === "string" ? lvl : String(lvl);

            return (
              <MotionWrapper key={lvl} delay={lvl * 0.1}>
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                  {/* Cabecera del nivel con indicador de completado */}
                  <div
                    className={`px-8 py-5 flex items-center justify-between border-b ${
                      isLevelComplete ? "border-purple-100 bg-purple-50/30" : "border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Badge de nivel */}
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black ${
                          isLevelComplete ? "bg-brand-secondary text-white" : "bg-brand-primary/10 text-brand-primary"
                        }`}
                      >
                        {safeLvlDisplay}
                      </span>
                      <h3 className="text-base font-black text-slate-800">{levelName}</h3>
                    </div>

                    {/* Indicador de nivel completado */}
                    {isLevelComplete && (
                      <span className="text-[10px] font-black text-brand-secondary uppercase tracking-widest flex items-center gap-1">
                        ✓ Completado
                      </span>
                    )}
                  </div>

                  {/* Skills del nivel */}
                  <div className="p-6 space-y-4">
                    {levelSkills.map((skill: Skill) => {
                      const skillProgress = progress.find((p) => p.skillId === skill.id);
                      const currentScore: number = skillProgress?.score ?? 0;

                      return (
                        <div key={skill.id}>
                          {isCoach ? (
                            <SkillProgressEditor
                              memberId={member.id}
                              skillId={skill.id}
                              skillName={skill.name}
                              currentScore={currentScore}
                            />
                          ) : (
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center">
                                <span className="text-sm font-bold text-slate-700">
                                  {skill.name}
                                </span>
                                <span className="text-sm font-black text-brand-primary">
                                  {currentScore}%
                                </span>
                              </div>
                              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary transition-all duration-700"
                                  style={{ width: `${currentScore}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </MotionWrapper>
            );
          })}
        </div>

        {/* Columna lateral: Badges y logros */}
        <div className="space-y-6">
          <MotionWrapper delay={0.4}>
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  Logros & Medallas
                </h3>
              </div>
              <div className="p-6">
                {member.badges && member.badges.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {member.badges.map((mb: MemberBadgeWithDetails, i: number) => {
                      const badgeIcon = mb.badge?.icon;
                      const badgeName = mb.badge?.name;

                      // Sanitización para renderizado de elementos
                      const safeIconDisplay = typeof badgeIcon === "string" ? badgeIcon : "🎖️";
                      const safeNameDisplay = typeof badgeName === "string" ? badgeName : "Medalla";

                      return (
                        <div
                          key={mb.badge?.id ?? `badge-${i}`}
                          className="aspect-square rounded-2xl bg-brand-primary/5 border border-brand-primary/20 flex flex-col items-center justify-center gap-2 shadow-sm p-2"
                        >
                          <span className="text-2xl">{safeIconDisplay}</span>
                          <span className="text-[9px] font-black text-brand-primary uppercase text-center px-1 leading-tight block">
                            {safeNameDisplay}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center space-y-2">
                    <p className="text-3xl">🎖️</p>
                    <p className="text-xs font-bold text-slate-400">
                      Completa habilidades para ganar tus primeras medallas.
                    </p>
                  </div>
                )}
                <p className="text-[10px] text-slate-300 font-medium italic text-center mt-4">
                  ¡Sigue practicando para brillar más!
                </p>
              </div>
            </div>
          </MotionWrapper>

          {/* Nota informativa para el coach sobre el sistema automático */}
          {isCoach && (
            <MotionWrapper delay={0.5}>
              <div className="bg-slate-50/80 rounded-[2rem] border border-slate-100 p-5 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: "var(--brand-primary)" }}>
                  ⚡ Sistema Automático
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Al marcar una skill como 100%, el sistema otorga
                  <span className="font-bold" style={{ color: "var(--brand-primary)" }}> +50 pts</span> automáticamente. Si
                  todas las skills del nivel se completan, la deportista recibe{" "}
                  <span className="font-bold" style={{ color: "var(--brand-secondary)" }}> +200 pts + badge</span>.
                </p>
              </div>
            </MotionWrapper>
          )}
        </div>
      </div>
    </div>
  );
}
