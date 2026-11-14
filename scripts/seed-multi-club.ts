/**
 * scripts/seed-multi-club.ts
 *
 * Crea 2 clubes de prueba con planes distintos para testing multi-tenant + limits.
 * Idempotente: se puede correr varias veces sin duplicar.
 *
 * Uso:
 *   SEED_DB=$(grep '^DATABASE_URL=' .env | sed 's/^DATABASE_URL=//' | tr -d '"' | sed 's/@db:5432/@localhost:5400/')
 *   DATABASE_URL="$SEED_DB" npx tsx scripts/seed-multi-club.ts
 */
import bcrypt from "bcryptjs";
import { prisma } from "../packages/db/src/index";
import type { PlanTier, Role } from "@repo/db";

interface ClubSeed {
    slug: string;
    name: string;
    plan: PlanTier;
    primary: string;
    secondary: string;
    accent: string;
    owners: number;
    coaches: number;
    members: number;
    missions: { name: string; type: "DAILY" | "WEEKLY" | "SPECIAL"; xp: number }[];
}

const CLUBS: ClubSeed[] = [
    {
        slug: "hielo-azul",
        name: "Hielo Azul",
        plan: "PREMIUM",
        primary: "#0EA5E9",
        secondary: "#06B6D4",
        accent: "#F59E0B",
        owners: 2,
        coaches: 2,
        members: 5,
        missions: [
            { name: "Entrenamiento mañana", type: "DAILY", xp: 10 },
            { name: "Flexibilidad 15min", type: "DAILY", xp: 5 },
            { name: "3 entrenamientos semana", type: "WEEKLY", xp: 30 },
        ],
    },
    {
        slug: "estrella-polaca",
        name: "Estrella Polaca",
        plan: "ULTRA",
        primary: "#DB2777",
        secondary: "#9333EA",
        accent: "#F59E0B",
        owners: 2,
        coaches: 2,
        members: 5,
        missions: [
            { name: "Calentamiento diario", type: "DAILY", xp: 10 },
            { name: "Practicar saltos", type: "DAILY", xp: 15 },
            { name: "Estiramiento nocturno", type: "DAILY", xp: 8 },
            { name: "Registrar 3 comidas saludables", type: "DAILY", xp: 5 },
            { name: "5 entrenamientos semana", type: "WEEKLY", xp: 40 },
            { name: "Mejorar 1 skill", type: "WEEKLY", xp: 30 },
        ],
    },
];

async function hashPassword(pwd: string): Promise<string> {
    return bcrypt.hash(pwd, 10);
}

async function ensureTenant(club: ClubSeed) {
    const existing = await prisma.tenant.findUnique({ where: { slug: club.slug } });
    if (existing) {
        return prisma.tenant.update({
            where: { id: existing.id },
            data: {
                plan: club.plan,
                primaryColor: club.primary,
                secondaryColor: club.secondary,
                accentColor: club.accent,
            },
        });
    }
    return prisma.tenant.create({
        data: {
            name: club.name,
            slug: club.slug,
            plan: club.plan,
            primaryColor: club.primary,
            secondaryColor: club.secondary,
            accentColor: club.accent,
            description: `Club de patinaje ${club.name}.`,
            city: "Santiago",
            country: "CL",
        },
    });
}

async function ensureUser(
    tenantId: string,
    email: string,
    name: string,
    passwordHash: string,
    role: Role
) {
    const existing = await prisma.user.findFirst({ where: { email } });
    if (existing) return existing;
    return prisma.user.create({
        data: { tenantId, email, name, passwordHash, role },
    });
}

async function ensureMember(
    tenantId: string,
    userId: string,
    firstName: string,
    lastName: string
) {
    const existing = await prisma.member.findFirst({ where: { userId } });
    if (existing) return existing;
    return prisma.member.create({
        data: {
            tenantId,
            userId,
            firstName,
            lastName,
            email: `${firstName.toLowerCase()}@${tenantId}.local`,
            displayName: firstName,
            level: 1,
            consentStatus: "VERIFIED",
            guardianConsent: true,
        },
    });
}

async function ensureMission(
    tenantId: string,
    name: string,
    type: "DAILY" | "WEEKLY" | "SPECIAL",
    xp: number
) {
    const existing = await prisma.mission.findFirst({ where: { tenantId, name } });
    if (existing) return existing;
    return prisma.mission.create({
        data: {
            tenantId,
            name,
            description: `Misión ${type.toLowerCase()}: ${name}`,
            type,
            xpReward: xp,
            isActive: true,
        },
    });
}

async function main() {
    const memberPassword = await hashPassword("Member123!");
    const staffPassword = await hashPassword("Staff123!");

    for (const club of CLUBS) {
        console.log(`\n🏒 Procesando club: ${club.name} (${club.slug}) [${club.plan}]`);

        const tenant = await ensureTenant(club);

        // Owners
        for (let i = 1; i <= club.owners; i++) {
            const email = `owner${i}@${club.slug}.cl`;
            await ensureUser(tenant.id, email, `${club.name} Owner ${i}`, staffPassword, "OWNER");
            console.log(`  ✓ OWNER ${email}`);
        }

        // Coaches
        for (let i = 1; i <= club.coaches; i++) {
            const email = `coach${i}@${club.slug}.cl`;
            await ensureUser(tenant.id, email, `${club.name} Coach ${i}`, staffPassword, "COACH");
            console.log(`  ✓ COACH ${email}`);
        }

        // Members
        const firstNames = ["Sofía", "Valentina", "Isidora", "Emilia", "Martina"];
        const lastNames = ["González", "Muñoz", "Rojas", "Pérez", "Silva"];
        for (let i = 1; i <= club.members; i++) {
            const email = `member${i}@${club.slug}.cl`;
            const first = firstNames[i - 1] ?? `Miembro${i}`;
            const last = lastNames[i - 1] ?? "Test";
            const user = await ensureUser(tenant.id, email, `${first} ${last}`, memberPassword, "MEMBER");
            await ensureMember(tenant.id, user.id, first, last);
            console.log(`  ✓ MEMBER ${email} (${first} ${last})`);
        }

        // Missions
        for (const m of club.missions) {
            await ensureMission(tenant.id, m.name, m.type, m.xp);
            console.log(`  ✓ MISIÓN ${m.type}: ${m.name} (${m.xp} XP)`);
        }

        console.log(`  ✅ ${club.name} listo.`);
    }

    // Bonus: cambiar "prisma" a ULTRA para testing visual
    const prismaTenant = await prisma.tenant.findUnique({ where: { slug: "prisma" } });
    if (prismaTenant) {
        await prisma.tenant.update({ where: { id: prismaTenant.id }, data: { plan: "ULTRA" } });
        console.log(`\n✅ Tenant "prisma" → ULTRA para testing visual`);
    }

    console.log("\n═══════════════════════════════════════");
    console.log("  CREDENCIALES DE PRUEBA");
    console.log("═══════════════════════════════════════");
    console.log("Club Hielo Azul (PREMIUM):");
    console.log("  Owner:  owner1@hielo-azul.cl / Staff123!");
    console.log("  Coach:  coach1@hielo-azul.cl / Staff123!");
    console.log("  Member: member1@hielo-azul.cl / Member123!");
    console.log("");
    console.log("Club Estrella Polaca (ULTRA):");
    console.log("  Owner:  owner1@estrella-polaca.cl / Staff123!");
    console.log("  Coach:  coach1@estrella-polaca.cl / Staff123!");
    console.log("  Member: member1@estrella-polaca.cl / Member123!");
    console.log("");
    console.log("Club Prisma (cambiado a ULTRA):");
    console.log("  Owner:  admin@prisma.com / prisma1234");
    console.log("  Member: demo@prismapatin.cl / Demo123!");
    console.log("═══════════════════════════════════════\n");
}

main()
    .catch((err) => {
        console.error("❌ Error:", err);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());