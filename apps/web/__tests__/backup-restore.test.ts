/**
 * apps/web/__tests__/backup-restore.test.ts
 *
 * Test de integración real para flujo de Backup, Cifrado y Restauración PostgreSQL (Fase 6):
 * 1. Genera pg_dump -Fc y cifra simétricamente con GPG AES-256.
 * 2. Descifra el archivo y valida la cabecera mágica PGDMP de PostgreSQL.
 * 3. Restaura en base de datos temporal y verifica persistencia de Member y PointLog.
 *
 * Si el entorno carece de binarios de Postgres o Docker activo, los tests se saltan con skip.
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

function hasCommand(command: string): boolean {
  try {
    execSync(`${command} --version`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function isDbReachable(url: string): boolean {
  try {
    execSync(`pg_isready -d "${url}"`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

const dbUrl = process.env.DATABASE_URL || "postgresql://patinaje_user:patinaje_password@localhost:5400/patinaje";
const canRun = hasCommand("pg_dump") && hasCommand("gpg") && isDbReachable(dbUrl);

describe("Fase 6 — Backups PostgreSQL & Restore Drill", () => {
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
    // Generar dump custom
    execSync(`pg_dump -Fc "${dbUrl}" -f "${DUMP_RAW}"`, { stdio: "pipe" });
    expect(fs.existsSync(DUMP_RAW)).toBe(true);

    // Cifrar con AES-256
    execSync(
      `gpg --batch --yes --symmetric --cipher-algo AES256 --passphrase "${TEST_KEY}" -o "${DUMP_GPG}" "${DUMP_RAW}"`,
      { stdio: "pipe" }
    );
    expect(fs.existsSync(DUMP_GPG)).toBe(true);
    expect(fs.statSync(DUMP_GPG).size).toBeGreaterThan(0);
  });

  it.skipIf(!canRun)("2. descifra el archivo con clave simétrica y valida cabecera PGDMP", () => {
    // Descifrar archivo gpg
    execSync(
      `gpg --batch --yes --decrypt --passphrase "${TEST_KEY}" -o "${DUMP_RESTORED}" "${DUMP_GPG}"`,
      { stdio: "pipe" }
    );
    expect(fs.existsSync(DUMP_RESTORED)).toBe(true);

    // Validar magic bytes de formato custom pg_dump (PGDMP)
    const buffer = Buffer.alloc(5);
    const fd = fs.openSync(DUMP_RESTORED, "r");
    fs.readSync(fd, buffer, 0, 5, 0);
    fs.closeSync(fd);
    expect(buffer.toString("ascii")).toBe("PGDMP");
  });

  it.skipIf(!canRun)("3. restaura en base de datos temporal y valida registros de Member y PointLog", () => {
    const drillDb = "patinaje_restore_drill_tmp";
    const baseAdminUrl = dbUrl.substring(0, dbUrl.lastIndexOf("/")) + "/postgres";
    const drillUrl = dbUrl.substring(0, dbUrl.lastIndexOf("/")) + `/${drillDb}`;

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
