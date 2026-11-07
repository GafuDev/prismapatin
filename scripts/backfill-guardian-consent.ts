/**
 * scripts/backfill-guardian-consent.ts
 *
 * Script de migración / backfill para miembros existentes:
 * Marca a los miembros con consentimiento pendiente como verificados (grandfathering).
 */
import { prisma } from "@repo/db";

export async function backfillGuardianConsent() {
  const now = new Date();
  const result = await prisma.member.updateMany({
    where: {
      consentStatus: "PENDING"
    },
    data: {
      guardianConsent: true,
      consentStatus: "VERIFIED",
      consentDate: now,
      consentToken: null,
      retentionLimit: null
    }
  });

  return result;
}

// Ejecución directa desde CLI
if (require.main === module || process.argv[1]?.endsWith("backfill-guardian-consent.ts")) {
  backfillGuardianConsent()
    .then((res) => {
      // Registrar cantidad de registros actualizados
      console.log(`[Backfill] ${res.count} miembros actualizados a VERIFIED.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error("[Backfill] Error ejecutando backfill:", err);
      process.exit(1);
    });
}

