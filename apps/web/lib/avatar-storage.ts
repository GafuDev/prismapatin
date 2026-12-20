/**
 * avatar-storage.ts — Almacenamiento local de avatares en el sistema de archivos.
 */
import fs from "node:fs";
import path from "node:path";
import { logger } from "@repo/logger";

// Resuelve el directorio base de uploads considerando Docker y entorno de desarrollo
function getUploadsDir(): string {
  if (process.env.UPLOADS_DIR) return process.env.UPLOADS_DIR;

  const inWebPackage =
    fs.existsSync(path.join(process.cwd(), "public")) &&
    !fs.existsSync(path.join(process.cwd(), "apps", "web"));

  return inWebPackage
    ? path.join(process.cwd(), "public", "uploads")
    : path.join(process.cwd(), "apps", "web", "public", "uploads");
}

// Obtiene el directorio absoluto de avatares para un tenant específico
export function getUploadDir(tenantId: string): string {
  return path.join(getUploadsDir(), "avatars", tenantId);
}

// Retorna una URL con versión (?v=<timestamp>) para invalidar caché en cambios sobre ruta estable
export function versionedAvatarUrl(baseUrl: string, version: number = Date.now()): string {
  const clean = baseUrl.split("?")[0] ?? baseUrl;
  return `${clean}?v=${version}`;
}

// Guarda el buffer del avatar procesado en disco y retorna la URL pública base
export async function saveAvatar(
  processed: Buffer,
  tenantId: string,
  memberId: string
): Promise<string> {
  const dir = getUploadDir(tenantId);
  await fs.promises.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, `${memberId}.webp`);
  await fs.promises.writeFile(filePath, processed);
  logger.info("[avatar:saved]", { tenantId, memberId });
  return `/uploads/avatars/${tenantId}/${memberId}.webp`;
}

// Elimina el archivo del avatar de disco sin lanzar error si no existe
export async function deleteAvatar(
  tenantId: string,
  memberId: string
): Promise<void> {
  const dir = getUploadDir(tenantId);
  const filePath = path.join(dir, `${memberId}.webp`);
  try {
    await fs.promises.unlink(filePath);
    logger.info("[avatar:deleted]", { tenantId, memberId });
  } catch {
    // El archivo no existe o ya fue eliminado
  }
}
