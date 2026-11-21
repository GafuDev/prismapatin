/**
 * Comprime imágenes en el cliente antes del upload.
 * - Archivos <1.5MB pasan sin tocar (evita re-compresión innecesaria).
 * - Fotos de cámara (3-8MB) bajan a ~700KB-1.2MB.
 * - Fallback silencioso a `file` original si el navegador no soporta OffscreenCanvas.
 */
function calculateTargetDimensions(width: number, height: number, maxDim: number) {
  const scale = Math.min(1, maxDim / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  return { w, h };
}

export async function compressImage(
  file: File,
  maxDim = 1920,
  quality = 0.82
): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (file.size < 1.5 * 1024 * 1024) return file;
  if (typeof OffscreenCanvas === "undefined") return file;

  try {
    const bitmap = await createImageBitmap(file);
    const { w, h } = calculateTargetDimensions(bitmap.width, bitmap.height, maxDim);

    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();

    const blob = await canvas.convertToBlob({ type: "image/jpeg", quality });
    const safeName = file.name.replace(/\.\w+$/, ".jpg");

    return new File([blob], safeName, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
