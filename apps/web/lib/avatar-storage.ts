/**
 * avatar-storage.ts — Almacenamiento local de avatares en el sistema de archivos.
 */
import fs from "fs";
import path from "path";
import { logger } from "@repo/logger";

// Obtiene el directorio absoluto de uploads según el directorio de trabajo
export function getUploadDir(tenantId: string): string {
  const inWebPackage =
    fs.existsSync(path.join(process.cwd(), "public")) &&
    !fs.existsSync(path.join(process.cwd(), "apps", "web"));

  const root = inWebPackage
    ? process.cwd()
    : path.join(process.cwd(), "apps", "web");

  return path.join(root, "public", "uploads", "avatars", tenantId);
}

// Guarda el buffer del avatar procesado en disco y retorna la URL pública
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

