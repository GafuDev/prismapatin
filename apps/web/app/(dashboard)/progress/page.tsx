import React from "react";
import MotionWrapper from "../../../components/ui/MotionWrapper";
import { getServerSession, type Session } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { getMemberProgress, getSkills } from "../../../app/actions/progress-actions";

export default async function ProgressPage() {
  const session = await getServerSession(authOptions) as Session | null;
  
  if (!session?.user?.id) return <div>No session</div>;

  // Buscar el perfil de miembro vinculado a este usuario
  const member = await prisma.member.findFirst({
    where: { userId: session.user.id },
    include: {
      badges: { include: { badge: true } },
      titles: { include: { title: true } }
    }
  });

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center text-3xl">⛸️</div>
        <h2 className="text-2xl font-black text-main-black">Perfil de Atleta No Vinculado</h2>
        <p className="text-main-gray max-w-md text-center">Aún no tienes un perfil de patinadora vinculado a tu cuenta de usuario. Contacta a tu coach para sincronizar tus avances.</p>
      </div>
    );
  }

  const [skills, progress] = await Promise.all([
    getSkills(),
    getMemberProgress(member.id)
  ]);

  // Agrupar skills por nivel
  const levels = [1, 2, 3]; // Ejemplo de niveles

  return (
    <div className="space-y-10">
      <div className="space-y-1">
        <h2 className="text-3xl font-black text-main-black tracking-tight">Mi Progreso: {member.firstName}</h2>
        <p className="text-main-gray font-medium">Sigue el avance de tus habilidades y logros artísticos.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {levels.map((lvl) => {
            const levelSkills = skills.filter(s => s.level === lvl);
            if (levelSkills.length === 0) return null;

            return (
              <MotionWrapper key={lvl} delay={lvl * 0.1}>
                <div className="bg-white p-10 rounded-[2.5rem] border border-pink-50 shadow-sm space-y-8">
                  <h3 className="text-xl font-black text-main-black flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-black">{lvl}</span>
                    Nivel {lvl}: {lvl === 1 ? 'Iniciación' : lvl === 2 ? 'Intermedio' : 'Avanzado'}
                  </h3>
                  
                  <div className="space-y-6">
                    {levelSkills.map((skill) => {
                      const skillProgress = progress.find(p => p.skillId === skill.id);
                      const score = skillProgress?.score || 0;

                      return (
                        <div key={skill.id} className="group space-y-2">
                          <div className="flex justify-between text-xs font-bold text-main-black uppercase">
                            <span>{skill.name}</span>
                            <span className="text-primary group-hover:scale-110 transition-transform">{score}%</span>
                          </div>
                          <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden border border-pink-50/50">
                            <div 
                              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-1000"
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          {skill.description && (
                            <p className="text-[10px] text-main-gray font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              {skill.description}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </MotionWrapper>
            );
          })}
          
          {skills.length === 0 && (
            <div className="p-10 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center text-main-gray font-medium italic">
              No hay habilidades configuradas para tu club aún.
            </div>
          )}
        </div>

        <div className="space-y-8">
          <MotionWrapper delay={0.4}>
            <div className="bg-white p-10 rounded-[2.5rem] border border-pink-50 shadow-sm space-y-8">
              <h3 className="text-xl font-black text-main-black">Logros & Medallas</h3>
              <div className="grid grid-cols-2 gap-4">
                {member.badges.length > 0 ? (
                  member.badges.map((mb, i) => (
                    <div 
                      key={i} 
                      className="aspect-square rounded-3xl flex flex-col items-center justify-center gap-2 transition-all border-2 bg-pink-50/30 border-pink-100 shadow-sm"
                    >
                       <div className="text-3xl">
                         {mb.badge.icon}
                       </div>
                       <span className="text-[8px] font-black uppercase text-center px-2 text-primary">
                         {mb.badge.name}
                       </span>
                    </div>
                  ))
                ) : (
                  <div className="col-span-2 py-10 text-center text-main-gray font-medium italic border-2 border-dashed border-slate-100 rounded-3xl">
                    Sigue entrenando para ganar tu primera medalla.
                  </div>
                )}
              </div>
              <p className="text-xs text-main-gray font-medium italic text-center">¡Sigue practicando para brillar más!</p>
            </div>
          </MotionWrapper>
        </div>
      </div>
    </div>
  );
}
