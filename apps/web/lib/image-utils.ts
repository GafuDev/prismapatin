/**
 * image-utils.ts — Procesamiento y optimización de imágenes con sharp.
 */
import sharp from "sharp";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_POST_COVER_BYTES = 5 * 1024 * 1024; // 5MB
const TARGET_SIZE = 512;
const POST_COVER_WIDTH = 1200;
const POST_COVER_HEIGHT = 630;
const WEBP_QUALITY = 85;

// Redimensiona y convierte un avatar a formato WebP optimizado (512x512)
export async function processAvatar(input: Buffer): Promise<Buffer | null> {
  if (!input || input.length === 0) return null;
  if (input.length > MAX_AVATAR_BYTES) return null;

  try {
    return await sharp(input)
      .resize(TARGET_SIZE, TARGET_SIZE, { fit: "cover" })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  } catch {
    return null;
  }
}

// Redimensiona y convierte una imagen de portada de blog a WebP optimizado (1200x630, máx 5 MB)
export async function processPostCoverImage(input: Buffer): Promise<Buffer | null> {
  if (!input || input.length === 0) return null;
  if (input.length > MAX_POST_COVER_BYTES) return null;

  try {
    return await sharp(input)
      .resize(POST_COVER_WIDTH, POST_COVER_HEIGHT, { fit: "cover", withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  } catch {
    return null;
  }
}
