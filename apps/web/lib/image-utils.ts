/**
 * image-utils.ts — Procesamiento y optimización de avatares con sharp.
 */
import sharp from "sharp";

const MAX_INPUT_BYTES = 2 * 1024 * 1024; // 2MB
const TARGET_SIZE = 512;
const WEBP_QUALITY = 85;

// Redimensiona y convierte una imagen a formato WebP optimizado
export async function processAvatar(input: Buffer): Promise<Buffer | null> {
  if (!input || input.length === 0) return null;
  if (input.length > MAX_INPUT_BYTES) return null;

  try {
    return await sharp(input)
      .resize(TARGET_SIZE, TARGET_SIZE, { fit: "cover" })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  } catch {
    // Buffer corrupto o no reconocido como formato de imagen
    return null;
  }
}

