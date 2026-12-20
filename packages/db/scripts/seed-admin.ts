import "dotenv/config";
import crypto from "node:crypto";
import { prisma } from "../src/index";
import bcrypt from "bcryptjs";

const { hash } = bcrypt;

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("seed-admin no puede ejecutarse con NODE_ENV=production.");
  }

  const rawPassword =
    process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(16).toString("base64url");
  const passwordHash = await hash(rawPassword, 10);

  // 1. Crear el Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: "prisma" },
    update: {},
    create: {
      name: "Prisma Patín",
      slug: "prisma"
    }
  });

  // 2. Crear el Usuario Admin
  await prisma.user.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: "admin@prisma.com"
      }
    },
    update: process.env.SEED_ADMIN_PASSWORD ? { passwordHash } : {},
    create: {
      email: "admin@prisma.com",
      name: "Admin Prisma",
      passwordHash: passwordHash,
      role: "OWNER",
      tenantId: tenant.id
    }
  });

  console.log("✅ Datos iniciales creados con éxito:");
  console.log("- Tenant Slug: prisma");
  console.log("- Email: admin@prisma.com");
  console.log(
    `- Password: ${process.env.SEED_ADMIN_PASSWORD ? "[tomada de SEED_ADMIN_PASSWORD]" : "[generada aleatoriamente; define SEED_ADMIN_PASSWORD en dev]"}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
