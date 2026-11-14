/**
 * packages/db/scripts/create-super-admin.ts
 *
 * Crea un usuario Super Admin con credenciales configurables.
 * Uso: npx tsx packages/db/scripts/create-super-admin.ts
 */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import bcrypt from "bcryptjs";
import { prisma } from "../src/index";

async function prompt(question: string): Promise<string> {
    const rl = createInterface({ input: stdin, output: stdout });
    const answer = await rl.question(question);
    rl.close();
    return answer.trim();
}

async function main() {
    let email = process.env.ADMIN_EMAIL;
    let password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME ?? "Super Admin";

    if (!email) email = await prompt("Email del Super Admin: ");
    if (!password) password = await prompt("Password (mín. 12 chars): ");
    if (!email || !password) throw new Error("Email y password son obligatorios");

    if (password.length < 12) {
        throw new Error("Password debe tener al menos 12 caracteres");
    }

    const existing = await prisma.user.findFirst({ where: { email } });
    if (existing) {
        console.log(`\n⚠️  Ya existe un usuario con email ${email} (id: ${existing.id})`);
        console.log(`   Rol actual: ${existing.role} · isSuperAdmin: ${existing.isSuperAdmin}`);
        console.log(`   Si quieres promoverlo: npx tsx packages/db/scripts/promote-super-admin.ts ${email}\n`);
        return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Tenant "Prisma Platform" (contenedor del super admin, no es un club real)
    let platformTenant = await prisma.tenant.findFirst({
        where: { slug: "prisma-platform" },
    });

    if (!platformTenant) {
        platformTenant = await prisma.tenant.create({
            data: {
                name: "Prisma Platform (Super Admin)",
                slug: "prisma-platform",
                primaryColor: "#7C3AED",
                secondaryColor: "#C084A0",
                accentColor: "#FBBF24",
            },
        });
        console.log(`\n✅ Tenant "prisma-platform" creado (id: ${platformTenant.id})`);
    }

    const user = await prisma.user.create({
        data: {
            email,
            name,
            passwordHash,
            role: "OWNER",
            tenantId: platformTenant.id,
            isSuperAdmin: true,
        },
    });

    console.log(`\n✅ Super Admin creado:`);
    console.log(`   ID:       ${user.id}`);
    console.log(`   Email:    ${email}`);
    console.log(`   Nombre:   ${name}`);
    console.log(`   Tenant:   ${platformTenant.slug}`);
    console.log(`\n   Login en http://localhost:3000/auth/login`);
    console.log(`   Tenant:   prisma-platform`);
    console.log(`   Panel SA: http://localhost:3000/super-admin\n`);
}

main()
    .catch((err) => {
        console.error("\n❌ Error:", err.message);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());