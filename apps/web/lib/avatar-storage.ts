/**
 * avatar-storage.ts — Almacenamiento local de imágenes (avatares, logos, portadas) en disco.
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

// Obtiene el directorio absoluto de portadas de blog para un tenant específico
export function getPostUploadDir(tenantId: string): string {
  return path.join(getUploadsDir(), "posts", tenantId);
}

// Retorna una URL con versión (?v=<version>) para invalidar caché en cambios sobre ruta estable
export function versionedAvatarUrl(
  baseUrl: string,
  version: number | string = Date.now()
): string {
  const clean = baseUrl.split("?")[0] ?? baseUrl;
  return `${clean}?v=${version}`;
}

export interface SaveImageOptions {
  dir: string;
  id: string;
  publicPrefix?: string;
}

// Helper reutilizable: guarda un WebP procesado en disco y retorna su URL pública base
export async function saveImage(
  processed: Buffer,
  { dir, id, publicPrefix }: SaveImageOptions
): Promise<string> {
  await fs.promises.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, `${id}.webp`);
  await fs.promises.writeFile(filePath, processed);
  logger.info("[image:saved]", { dir, id });
  if (publicPrefix) {
    return `${publicPrefix.replace(/\/$/, "")}/${id}.webp`;
  }
  return `/uploads/${id}.webp`;
}

// Helper reutilizable: elimina una imagen en disco sin lanzar error si no existe
export async function deleteImage({ dir, id }: Omit<SaveImageOptions, "publicPrefix">): Promise<void> {
  const filePath = path.join(dir, `${id}.webp`);
  try {
    await fs.promises.unlink(filePath);
    logger.info("[image:deleted]", { dir, id });
  } catch {
    // El archivo no existe o ya fue eliminado
  }
}

// Guarda el buffer del avatar procesado en disco y retorna la URL pública base
export async function saveAvatar(
  processed: Buffer,
  tenantId: string,
  memberId: string
): Promise<string> {
  return saveImage(processed, {
    dir: getUploadDir(tenantId),
    id: memberId,
    publicPrefix: `/uploads/avatars/${tenantId}`,
  });
}

// Elimina el archivo del avatar de disco sin lanzar error si no existe
export async function deleteAvatar(tenantId: string, memberId: string): Promise<void> {
  await deleteImage({ dir: getUploadDir(tenantId), id: memberId });
}

// Guarda la portada WebP de un post en /uploads/posts/<tenantId>/<postId>.webp
export async function savePostCover(
  processed: Buffer,
  tenantId: string,
  postId: string
): Promise<string> {
  return saveImage(processed, {
    dir: getPostUploadDir(tenantId),
    id: postId,
    publicPrefix: `/uploads/posts/${tenantId}`,
  });
}

// Elimina la portada de un post en disco sin lanzar error si no existe
export async function deletePostCover(tenantId: string, postId: string): Promise<void> {
  await deleteImage({ dir: getPostUploadDir(tenantId), id: postId });
}
