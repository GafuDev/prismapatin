import "dotenv/config"; 
import { prisma } from "../src/index";
import bcrypt from "bcryptjs";

const { hash } = bcrypt;

async function main() {
  const passwordHash = await hash("prisma1234", 10);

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
    update: {},
    create: {
      email: "admin@prisma.com",
      name: "Admin Prisma",
      passwordHash: passwordHash,
      role: "OWNER",
      tenantId: tenant.id
    }
  });

  console.log("✅ Datos iniciales creados con éxito:");
  console.log(`- Tenant Slug: prisma`);
  console.log(`- Email: admin@prisma.com`);
  console.log(`- Password: prisma1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
