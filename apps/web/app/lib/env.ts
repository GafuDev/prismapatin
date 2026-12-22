import { z } from "zod";

const envSchema = z.object({
  ALLOWED_ORIGINS: z.string().optional(),
  DATABASE_URL: z.string().url().startsWith("postgres"),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  POSTGRES_DB: z.string().min(1),
  POSTGRES_PASSWORD: z.string().min(12),
  POSTGRES_USER: z.string().min(1)
});

export function getServerEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    throw new Error(`Environment validation failed: ${(error as Error).message}`);
  }
}

export function getAllowedOrigins(): string[] {
  try {
    const env = getServerEnv();
    const extra = env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()) ?? [];
    return [env.NEXTAUTH_URL, ...extra].filter(Boolean);
  } catch (error) {
    throw new Error(`Allowed origins unavailable: ${(error as Error).message}`);
  }
}
