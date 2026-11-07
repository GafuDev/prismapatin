/**
 * scripts/create-api-key.ts
 *
 * Genera una API key para el webhook deportivo.
 * Uso: npx tsx scripts/create-api-key.ts <tenantSlug> [nombre]
 */
import { randomBytes } from "node:crypto";
import { hash } from "bcryptjs";
import { prisma } from "../packages/db/src/index";
import { encryptSecret } from "../apps/web/lib/crypto";

async function main() {
    const tenantSlug = process.argv[2] ?? "prisma";
    const name = process.argv[3] ?? "Sports App";
    const encryptionKey = process.env.ENCRYPTION_KEY;

    if (!encryptionKey) {
        throw new Error("ENCRYPTION_KEY no está definida en .env");
    }
    if (!/^[0-9a-f]{64}$/.test(encryptionKey)) {
        throw new Error("ENCRYPTION_KEY debe ser 64 caracteres hex (32 bytes)");
    }

    const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new Error(`Tenant '${tenantSlug}' no existe`);

    const keyId = "key_" + randomBytes(8).toString("hex");
    const secret = randomBytes(32).toString("base64url");
    const keyHash = await hash(secret, 10);
    const secretEncrypted = encryptSecret(secret, encryptionKey);

    const record = await prisma.apiKey.create({
        data: { tenantId: tenant.id, keyId, keyHash, secretEncrypted, name },
    });

    console.log("\n✅ API Key creada:");
    console.log("   ID DB:", record.id);
    console.log("   Tenant:", tenant.name);
    console.log("\n🔑 Guárdala ahora, no se muestra de nuevo:");
    console.log(`   X-Api-Key: ${keyId}.${secret}\n`);
}

main()
    .catch((e) => {
        console.error("Error:", e.message);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());