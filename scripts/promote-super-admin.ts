/**
 * promote-super-admin.ts — Script CLI para otorgar rol Super Admin a un usuario.
 */
import { prisma } from "../packages/db/src";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Uso: npx tsx scripts/promote-super-admin.ts <email>");
    process.exit(1);
  }

  const existing = await prisma.user.findFirstOrThrow({
    where: { email: email.toLowerCase() },
  });

  const user = await prisma.user.update({
    where: { id: existing.id },
    data: { isSuperAdmin: true },
  });

  console.log(`✅ ${user.email} ahora es Super Admin`);
}

main()
  .catch((err) => {
    console.error("❌ Error al promover usuario:", err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

