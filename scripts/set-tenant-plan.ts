/**
 * scripts/set-tenant-plan.ts
 *
 * Asigna un plan a un tenant vía CLI (sin super admin UI todavía).
 * Uso: npx tsx scripts/set-tenant-plan.ts <slug> <plan>
 * Ejemplo: npx tsx scripts/set-tenant-plan.ts prisma PREMIUM
 */
import { prisma } from "../packages/db/src/index";
import type { PlanTier } from "@repo/db";

const VALID_PLANS = ["BASIC", "PREMIUM", "ULTRA", "FEDERATED"] as const;

function validateArgs(slug?: string, plan?: string): plan is PlanTier {
  if (!slug || !plan) {
    console.error("Uso: npx tsx scripts/set-tenant-plan.ts <slug> <PLAN>");
    console.error("Planes válidos:", VALID_PLANS.join(", "));
    return false;
  }
  if (!VALID_PLANS.includes(plan as PlanTier)) {
    console.error(`Plan inválido: ${plan}`);
    return false;
  }
  return true;
}

async function main() {
  const slug = process.argv[2];
  const plan = process.argv[3];
  if (!validateArgs(slug, plan)) process.exit(1);

  const tenant = await prisma.tenant.update({
    where: { slug },
    data: { plan: plan as PlanTier },
  });

  console.log(`✅ Tenant "${slug}" ahora tiene plan ${plan}`);
  console.log(`   planStartedAt: ${tenant.planStartedAt.toISOString()}`);
  console.log(`   planExpiresAt: ${tenant.planExpiresAt?.toISOString() ?? "sin vencimiento"}`);
}

main()
  .catch((err) => {
    console.error("Error:", err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
