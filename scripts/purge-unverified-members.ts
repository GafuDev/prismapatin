/**
 * scripts/purge-unverified-members.ts
 *
 * Purga de miembros inactivos con consentimiento PENDING tras superar
 * el período de retención estipulado (30 días por defecto).
 */
import { prisma } from "@repo/db";

export async function purgeUnverifiedMembers(retentionDays = 30) {
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

  const result = await prisma.member.deleteMany({
    where: {
      consentStatus: "PENDING",
      createdAt: { lt: cutoff }
    }
  });

  return result;
}

// Ejecución directa desde CLI
if (require.main === module || process.argv[1]?.endsWith("purge-unverified-members.ts")) {
  purgeUnverifiedMembers()
    .then((res) => {
      // Registrar cantidad de registros purgados
      console.log(`[Purge] ${res.count} miembros pendientes eliminados.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error("[Purge] Error ejecutando purga:", err);
      process.exit(1);
    });
}

