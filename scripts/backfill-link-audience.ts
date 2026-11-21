/**
 * scripts/backfill-link-audience.ts
 *
 * Backfill idempotente: asigna audiencia "todos" ({ linkId, memberId: null, groupId: null })
 * a todo ExternalLink existente que no tenga registros en LinkAudience.
 */
import "dotenv/config";
import { prisma } from "@repo/db";

async function main() {
  try {
    const linksWithoutAudience = await prisma.externalLink.findMany({
      where: {
        audiences: {
          none: {},
        },
      },
      select: { id: true },
    });

    if (linksWithoutAudience.length === 0) {
      console.log("0 links migrated");
      return;
    }

    let count = 0;
    for (const link of linksWithoutAudience) {
      await prisma.linkAudience.create({
        data: {
          linkId: link.id,
          memberId: null,
          groupId: null,
        },
      });
      count++;
    }

    console.log(`${count} links migrated`);
  } catch (error) {
    console.error("Error executing backfill:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

void main();
