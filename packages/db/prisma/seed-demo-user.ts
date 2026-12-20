/**
 * seed-demo-user.ts
 *
 * Crea una patinadora demo completa para probar la gamificacion.
 * El script usa nombres y razones estables para poder ejecutarse varias veces
 * sin duplicar XP, logros, misiones ni participaciones.
 *
 * Ejecucion sugerida:
 * npx tsx packages/db/prisma/seed-demo-user.ts
 */
import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma, type MissionType } from "../src/index";

const DEMO_EMAIL = "demo@prismapatin.cl";
const DEMO_PASSWORD =
  process.env.SEED_DEMO_PASSWORD || crypto.randomBytes(16).toString("base64url");
const DEMO_XP_LOGS = Array.from({ length: 17 }, (_, index) => ({
  reason: `Demo XP ${String(index + 1).padStart(2, "0")}`,
  points: 500
}));

const XP_BADGES = [
  { name: "Esfuerzo", icon: "\u{1F496}", description: "Alcanza 100 XP acumulada." },
  { name: "Constancia", icon: "\u{1F525}", description: "Alcanza 500 XP acumulada." },
  { name: "Dedicaci\u00f3n", icon: "\u{2B50}", description: "Alcanza 1000 XP acumulada." },
  { name: "Perseverancia", icon: "\u{1F48E}", description: "Alcanza 2500 XP acumulada." },
  { name: "Prisma", icon: "\u{1F451}", description: "Alcanza 5000 XP acumulada." }
] as const;

const ELIGIBLE_TITLES = ["Promesa del Club", "Patinadora Destacada", "Talento Prisma"] as const;

const ELIGIBLE_FRAMES = [
  { name: "Marco Rosa", imageUrl: "/frames/marco-rosa.png" },
  { name: "Marco Prisma", imageUrl: "/frames/marco-prisma.png" }
] as const;

const DEMO_MISSIONS = [
  {
    name: "Asistir a entrenamiento",
    description: "Participa en el entrenamiento de hoy.",
    type: "DAILY" as MissionType,
    xpReward: 10
  },
  {
    name: "Participar en 3 entrenamientos",
    description: "Completa tres entrenamientos durante esta semana.",
    type: "WEEKLY" as MissionType,
    xpReward: 30
  }
] as const;

function getMissionPeriodKey(type: MissionType, date = new Date()) {
  if (type === "DAILY") return date.toISOString().slice(0, 10);
  if (type === "SPECIAL") return "special";

  const monday = new Date(date);
  const weekday = monday.getUTCDay() || 7;
  monday.setUTCDate(monday.getUTCDate() - weekday + 1);
  return monday.toISOString().slice(0, 10);
}

async function getOrCreateTenant() {
  const existingTenant = await prisma.tenant.findFirst({ orderBy: { createdAt: "asc" } });
  if (existingTenant) return existingTenant;

  return prisma.tenant.create({
    data: { name: "Prisma Patin Demo", slug: "prisma-demo" }
  });
}

async function createDemoXp(memberId: string, tenantId: string) {
  const existingLogs = await prisma.pointLog.findMany({
    where: { memberId, tenantId, reason: { in: DEMO_XP_LOGS.map((log) => log.reason) } },
    select: { reason: true }
  });
  const existingReasons = new Set(existingLogs.map((log) => log.reason));

  await prisma.pointLog.createMany({
    data: DEMO_XP_LOGS.filter((log) => !existingReasons.has(log.reason)).map((log) => ({
      memberId,
      tenantId,
      points: log.points,
      reason: log.reason,
      type: "system",
      createdById: null
    }))
  });
}

async function unlockBadges(memberId: string, tenantId: string) {
  for (const rule of XP_BADGES) {
    const badge =
      (await prisma.badge.findFirst({ where: { tenantId, name: rule.name } })) ??
      (await prisma.badge.create({
        data: { tenantId, ...rule, category: "SYSTEM" }
      }));

    await prisma.memberBadge.upsert({
      where: { memberId_badgeId: { memberId, badgeId: badge.id } },
      update: {},
      create: { memberId, badgeId: badge.id }
    });
  }
}

async function unlockTitles(memberId: string, tenantId: string) {
  await prisma.memberTitle.updateMany({ where: { memberId }, data: { isActive: false } });

  for (const name of ELIGIBLE_TITLES) {
    const title =
      (await prisma.title.findFirst({ where: { tenantId, name } })) ??
      (await prisma.title.create({ data: { tenantId, name } }));

    await prisma.memberTitle.upsert({
      where: { memberId_titleId: { memberId, titleId: title.id } },
      update: { isActive: name === "Talento Prisma" },
      create: { memberId, titleId: title.id, isActive: name === "Talento Prisma" }
    });
  }
}

async function unlockFrames(memberId: string, tenantId: string) {
  await prisma.memberFrame.updateMany({ where: { memberId }, data: { isActive: false } });

  for (const rule of ELIGIBLE_FRAMES) {
    const frame =
      (await prisma.frame.findFirst({ where: { tenantId, name: rule.name } })) ??
      (await prisma.frame.create({ data: { tenantId, ...rule } }));

    await prisma.memberFrame.upsert({
      where: { memberId_frameId: { memberId, frameId: frame.id } },
      update: { isActive: rule.name === "Marco Prisma" },
      create: { memberId, frameId: frame.id, isActive: rule.name === "Marco Prisma" }
    });
  }
}

async function completeDemoMissions(memberId: string, tenantId: string) {
  for (const rule of DEMO_MISSIONS) {
    const mission = await prisma.mission.upsert({
      where: { tenantId_name: { tenantId, name: rule.name } },
      update: {},
      create: { tenantId, ...rule }
    });

    const periodKey = getMissionPeriodKey(mission.type);
    await prisma.memberMission.upsert({
      where: { memberId_missionId_periodKey: { memberId, missionId: mission.id, periodKey } },
      update: {},
      create: { memberId, missionId: mission.id, periodKey }
    });
  }
}

async function joinActiveSeason(memberId: string, tenantId: string) {
  const now = new Date();
  const endsAt = new Date(now);
  endsAt.setUTCDate(endsAt.getUTCDate() + 90);

  const season =
    (await prisma.season.findFirst({
      where: { tenantId, startsAt: { lte: now }, endsAt: { gte: now } },
      orderBy: { startsAt: "desc" }
    })) ??
    (await prisma.season.upsert({
      where: { tenantId_name: { tenantId, name: "Temporada Demo Activa" } },
      update: {},
      create: {
        tenantId,
        name: "Temporada Demo Activa",
        description: "Temporada creada para probar el sistema de gamificacion.",
        startsAt: now,
        endsAt
      }
    }));

  await prisma.memberSeason.upsert({
    where: { memberId_seasonId: { memberId, seasonId: season.id } },
    update: {},
    create: { memberId, seasonId: season.id }
  });
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("seed-demo-user no puede ejecutarse con NODE_ENV=production.");
  }

  const existingUser = await prisma.user.findFirst({ where: { email: DEMO_EMAIL } });
  const tenant = existingUser
    ? await prisma.tenant.findUniqueOrThrow({ where: { id: existingUser.tenantId } })
    : await getOrCreateTenant();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: DEMO_EMAIL } },
    update: { name: "Patinadora Demo", passwordHash, role: "MEMBER" },
    create: {
      tenantId: tenant.id,
      email: DEMO_EMAIL,
      name: "Patinadora Demo",
      passwordHash,
      role: "MEMBER"
    }
  });

  const member =
    (await prisma.member.findFirst({ where: { userId: user.id, tenantId: tenant.id } })) ??
    await prisma.member.create({
      data: {
        tenantId: tenant.id,
        userId: user.id,
        firstName: "Patinadora",
        lastName: "Demo",
        consentStatus: "VERIFIED",
        guardianConsent: true,
        consentDate: new Date()
      }
    });

  await createDemoXp(member.id, tenant.id);
  await unlockBadges(member.id, tenant.id);
  await unlockTitles(member.id, tenant.id);
  await unlockFrames(member.id, tenant.id);
  await completeDemoMissions(member.id, tenant.id);
  await joinActiveSeason(member.id, tenant.id);

  await prisma.member.updateMany({
    where: { userId: user.id, consentStatus: "PENDING" },
    data: {
      consentStatus: "VERIFIED",
      guardianConsent: true,
      consentDate: new Date(),
    },
  });

  console.log("Usuario demo creado correctamente");
  console.log(`Email: ${DEMO_EMAIL}`);
  console.log(
    `Password: ${process.env.SEED_DEMO_PASSWORD ? "[tomada de SEED_DEMO_PASSWORD]" : "[generada aleatoriamente; define SEED_DEMO_PASSWORD en dev]"}`
  );
}

main()
  .catch((error) => {
    console.error("No fue posible crear el usuario demo.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
