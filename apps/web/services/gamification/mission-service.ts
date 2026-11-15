/**
 * mission-service.ts
 *
 * Mantiene las misiones base y calcula su periodo recurrente.
 * Completar una mision y registrar su XP ocurre en una sola transaccion.
 */

import { prisma, type MissionType } from "@repo/db";

const DEFAULT_MISSIONS = [
  {
    name: "Asistir a entrenamiento",
    description: "Participa en el entrenamiento de hoy.",
    type: "DAILY" as MissionType,
    xpReward: 10
  },
  {
    name: "Completar calentamiento",
    description: "Completa tu calentamiento antes de entrenar.",
    type: "DAILY" as MissionType,
    xpReward: 15
  },
  {
    name: "Practicar flexibilidad",
    description: "Dedica una sesion a mejorar tu flexibilidad.",
    type: "DAILY" as MissionType,
    xpReward: 5
  },
  {
    name: "Participar en 3 entrenamientos",
    description: "Completa tres entrenamientos durante esta semana.",
    type: "WEEKLY" as MissionType,
    xpReward: 30
  },
  {
    name: "Completar 5 habilidades",
    description: "Completa cinco habilidades durante esta semana.",
    type: "WEEKLY" as MissionType,
    xpReward: 50
  }
];

export function getMissionPeriodKey(type: MissionType, date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  if (type === "DAILY") return day;
  if (type === "SPECIAL") return "special";

  const monday = new Date(date);
  const weekday = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - weekday + 1);
  return monday.toISOString().slice(0, 10);
}

export async function ensureDefaultMissions(tenantId: string) {
  await Promise.all(
    DEFAULT_MISSIONS.map((mission) =>
      prisma.mission.upsert({
        where: { tenantId_name: { tenantId, name: mission.name } },
        update: {},
        create: { tenantId, ...mission }
      })
    )
  );
}

export async function completeMemberMission(memberId: string, tenantId: string, missionId: string) {
  const mission = await prisma.mission.findFirst({
    where: { id: missionId, tenantId, isActive: true }
  });
  if (!mission) return { success: false as const, error: "NOT_FOUND" };

  const periodKey = getMissionPeriodKey(mission.type);
  const existing = await prisma.memberMission.findUnique({
    where: { memberId_missionId_periodKey: { memberId, missionId, periodKey } }
  });
  if (existing) return { success: false as const, error: "ALREADY_COMPLETED" };

  await prisma.$transaction([
    prisma.memberMission.create({
      data: { memberId, missionId, periodKey, completedAt: new Date() }
    }),
    prisma.pointLog.create({
      data: {
        memberId,
        tenantId,
        points: mission.xpReward,
        reason: `Mision completada: ${mission.name}`,
        type: "system",
        createdById: null
      }
    })
  ]);

  return { success: true as const, xpReward: mission.xpReward };
}
