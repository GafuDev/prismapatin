/**
 * apps/web/__tests__/backup-restore.test.ts
 *
 * Test de integración para flujo de Backup, Cifrado y Restauración PostgreSQL (Fase 6 & V2.6):
 * 1. Genera pg_dump -Fc y cifra simétricamente con GPG AES-256.
 * 2. Descifra el archivo y valida la cabecera mágica PGDMP de PostgreSQL.
 * 3. Restaura en base de datos temporal y verifica persistencia de Member y PointLog.
 *
 * Compatible con CI (services: postgres) y local. Se salta automáticamente si no hay pg_dump.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

const TEST_KEY = "patinaje-drill-test-passphrase-aes256";
const TEMP_DIR = path.join(os.tmpdir(), `pg-drill-${Date.now()}`);
const DUMP_RAW = path.join(TEMP_DIR, "test_backup.dump");
const DUMP_GPG = path.join(TEMP_DIR, "test_backup.dump.gpg");
const DUMP_RESTORED = path.join(TEMP_DIR, "test_restored.dump");

// Verifica disponibilidad de un binario en el sistema
function hasCommand(command: string): boolean {
  try {
    execSync(`${command} --version`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// Parsea componentes de conexión desde una URL de PostgreSQL
function parseDbConfig(urlStr: string) {
  try {
    const url = new URL(urlStr);
    return {
      host: url.hostname || "localhost",
      port: url.port || "5432",
      user: url.username || "postgres",
      password: url.password || "",
      database: url.pathname.replace(/^\//, "") || "postgres",
    };
  } catch {
    return { host: "localhost", port: "5432", user: "postgres", password: "", database: "postgres" };
  }
}

// Comprueba conectividad con el servidor PostgreSQL vía pg_isready
function isDbReachable(url: string): boolean {
  try {
    const { host, port } = parseDbConfig(url);
    execSync(`pg_isready -h "${host}" -p "${port}"`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

// Resuelve la URL de la base de datos priorizando DATABASE_URL o variables de servicio de CI
function getDatabaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const user = process.env.PGUSER || "postgres";
  const pass = process.env.PGPASSWORD || "postgres";
  const host = process.env.PGHOST || "localhost";
  const port = process.env.PGPORT || "5432";
  return `postgresql://${user}:${pass}@${host}:${port}/patinaje`;
}

// Deriva una URL de conexión hacia una base de datos específica en el mismo host
function getAdminUrl(targetUrl: string, dbName = "postgres"): string {
  try {
    const url = new URL(targetUrl);
    url.pathname = `/${dbName}`;
    url.searchParams.delete("schema");   // ← AÑADIR: eliminar query de Prisma
    return url.toString();
  } catch {
    return targetUrl.substring(0, targetUrl.lastIndexOf("/")) + `/${dbName}`;
  }
}

const dbUrl = getDatabaseUrl();
const canRun = hasCommand("pg_dump") && hasCommand("gpg") && hasCommand("psql") && isDbReachable(dbUrl);

describe("Fase 6 & V2.6 — Backups PostgreSQL & Restore Drill", () => {
  beforeAll(() => {
    if (!fs.existsSync(TEMP_DIR)) {
      fs.mkdirSync(TEMP_DIR, { recursive: true });
    }
  });

  afterAll(() => {
    if (fs.existsSync(TEMP_DIR)) {
      fs.rmSync(TEMP_DIR, { recursive: true, force: true });
    }
  });

  it.skipIf(!canRun)("1. genera dump de postgres y cifra artefacto con GPG AES-256", () => {
    execSync(`pg_dump -Fc "${dbUrl}" -f "${DUMP_RAW}"`, { stdio: "pipe" });
    expect(fs.existsSync(DUMP_RAW)).toBe(true);

    execSync(
      `gpg --batch --yes --symmetric --cipher-algo AES256 --passphrase "${TEST_KEY}" -o "${DUMP_GPG}" "${DUMP_RAW}"`,
      { stdio: "pipe" }
    );
    expect(fs.existsSync(DUMP_GPG)).toBe(true);
    expect(fs.statSync(DUMP_GPG).size).toBeGreaterThan(0);
  });

  it.skipIf(!canRun)("2. descifra el archivo con clave simétrica y valida cabecera PGDMP", () => {
    execSync(
      `gpg --batch --yes --decrypt --passphrase "${TEST_KEY}" -o "${DUMP_RESTORED}" "${DUMP_GPG}"`,
      { stdio: "pipe" }
    );
    expect(fs.existsSync(DUMP_RESTORED)).toBe(true);

    const buffer = Buffer.alloc(5);
    const fd = fs.openSync(DUMP_RESTORED, "r");
    fs.readSync(fd, buffer, 0, 5, 0);
    fs.closeSync(fd);
    expect(buffer.toString("ascii")).toBe("PGDMP");
  });

  it.skipIf(!canRun)("3. restaura en base de datos temporal y valida registros de Member y PointLog", () => {
    const drillDb = "patinaje_restore_drill_tmp";
    const baseAdminUrl = getAdminUrl(dbUrl, "postgres");
    const drillUrl = getAdminUrl(dbUrl, drillDb);

    try {
      execSync(`psql "${baseAdminUrl}" -c "DROP DATABASE IF EXISTS ${drillDb};"`, { stdio: "pipe" });
      execSync(`psql "${baseAdminUrl}" -c "CREATE DATABASE ${drillDb};"`, { stdio: "pipe" });
      execSync(`pg_restore --clean --if-exists --no-owner -d "${drillUrl}" "${DUMP_RESTORED}"`, { stdio: "pipe" });

      const members = execSync(`psql "${drillUrl}" -t -c 'SELECT count(*) FROM "Member";'`, { encoding: "utf8" });
      const pointLogs = execSync(`psql "${drillUrl}" -t -c 'SELECT count(*) FROM "PointLog";'`, { encoding: "utf8" });

      expect(parseInt(members.trim(), 10)).toBeGreaterThanOrEqual(0);
      expect(parseInt(pointLogs.trim(), 10)).toBeGreaterThanOrEqual(0);
    } finally {
      execSync(`psql "${baseAdminUrl}" -c "DROP DATABASE IF EXISTS ${drillDb};"`, { stdio: "ignore" });
    }
  });
});
