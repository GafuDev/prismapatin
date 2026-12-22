#!/usr/bin/env node
/* global process, console */
/**
 * scripts/check-revalidate.mjs
 *
 * Verifica la regla de arquitectura de mutaciones (AUD-005 / Fase 4.4):
 * 1. Todo archivo en apps/web/app/actions/*.ts con mutaciones Prisma
 *    (create|createMany|update|updateMany|upsert|delete|deleteMany)
 *    debe importar el helper central `lib/revalidate` y NO usar `revalidatePath` suelto.
 * 2. Toda ruta declarada en `REVALIDATED_ROUTE_PATTERNS` de `apps/web/lib/revalidate.ts`
 *    debe existir como `page.tsx` real (no stub de redirect puro).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ACTIONS_DIR = path.join(ROOT, "apps", "web", "app", "actions");
const REVALIDATE_FILE = path.join(ROOT, "apps", "web", "lib", "revalidate.ts");
const APP_DIR = path.join(ROOT, "apps", "web", "app");

const MUTATION_REGEX = /\bprisma\.\w+\.(create|createMany|update|updateMany|upsert|delete|deleteMany)\b/;
const REVALIDATE_IMPORT_REGEX = /from\s+["'][^"']*lib\/revalidate["']/;
const RAW_REVALIDATE_PATH_REGEX = /\brevalidatePath\s*\(/;

const FORBIDDEN_REDIRECT_STUBS = new Set([
  "/dashboard/exercises",
  "/dashboard/links",
  "/dashboard/missions/manage",
  "/dashboard/training",
  "/dashboard/settings",
]);

const errors = [];

const actionFiles = fs.readdirSync(ACTIONS_DIR).filter((f) => f.endsWith(".ts"));
for (const file of actionFiles) {
  const fullPath = path.join(ACTIONS_DIR, file);
  const content = fs.readFileSync(fullPath, "utf8");

  if (RAW_REVALIDATE_PATH_REGEX.test(content)) {
    errors.push(`${file}: usa revalidatePath() directo en lugar del helper central lib/revalidate.ts`);
  }

  if (MUTATION_REGEX.test(content) && !REVALIDATE_IMPORT_REGEX.test(content)) {
    errors.push(`${file}: contiene mutación Prisma sin importar helper de lib/revalidate.ts`);
  }
}

const revalidateContent = fs.readFileSync(REVALIDATE_FILE, "utf8");
const arrayMatch = revalidateContent.match(/REVALIDATED_ROUTE_PATTERNS\s*=\s*\[([\s\S]*?)\]\s*as const/);
if (!arrayMatch) {
  errors.push("apps/web/lib/revalidate.ts: no se encontró REVALIDATED_ROUTE_PATTERNS");
} else {
  const routes = [...arrayMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const route of routes) {
    if (FORBIDDEN_REDIRECT_STUBS.has(route)) {
      errors.push(`lib/revalidate.ts: ruta stub prohibida '${route}'`);
      continue;
    }
    const rel = route.replace(/^\//, "");
    const directPage = path.join(APP_DIR, rel, "page.tsx");
    const publicPage = path.join(APP_DIR, "(public)", rel, "page.tsx");
    const pageFile = fs.existsSync(directPage)
      ? directPage
      : fs.existsSync(publicPage)
        ? publicPage
        : null;
    if (!pageFile) {
      errors.push(`lib/revalidate.ts: la ruta '${route}' no tiene page.tsx real en apps/web/app`);
      continue;
    }
    const pageSrc = fs.readFileSync(pageFile, "utf8");
    if (!pageSrc.includes("<") && /\bredirect\(/.test(pageSrc)) {
      errors.push(`lib/revalidate.ts: '${route}' es un redirect stub puro (${path.relative(ROOT, pageFile)})`);
    }
  }
}

if (errors.length > 0) {
  console.error("❌ check-revalidate falló:");
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`✅ check-revalidate OK (${actionFiles.length} archivos de acciones verificados)`);
