/**
 * crypto.ts — Utilidades criptográficas para webhooks (Fase 8).
 * Usamos el módulo nativo `node:crypto` para evitar dependencias externas.
 */
import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const ALGO = "aes-256-gcm";
const IV_BYTES = 12; // GCM recomienda 96 bits de IV

/** Cifra un secreto en texto plano con AES-256-GCM y lo devuelve como base64. */
export function encryptSecret(plain: string, hexKey: string): string {
  const key = Buffer.from(hexKey, "hex");
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Formato: iv(12) + tag(16) + ciphertext — todo en base64
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

/** Descifra un valor producido por encryptSecret. Lanza si el tag no coincide. */
export function decryptSecret(encoded: string, hexKey: string): string {
  const key = Buffer.from(hexKey, "hex");
  const buf = Buffer.from(encoded, "base64");
  const iv = buf.subarray(0, IV_BYTES);
  const tag = buf.subarray(IV_BYTES, IV_BYTES + 16);
  const ciphertext = buf.subarray(IV_BYTES + 16);
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

/** Calcula HMAC-SHA256 sobre el cuerpo crudo y lo devuelve en hex. */
export function computeHmac(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

/**
 * Comparación en tiempo constante para prevenir timing-attacks.
 * Ambos strings se convierten a Buffer y se pads al mayor tamaño
 * antes de llamar a timingSafeEqual para que no se filtre la longitud.
 */
export function safeCompare(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  const bufA = Buffer.alloc(len);
  const bufB = Buffer.alloc(len);
  Buffer.from(a).copy(bufA);
  Buffer.from(b).copy(bufB);
  return timingSafeEqual(bufA, bufB);
}

