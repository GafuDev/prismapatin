/**
 * env.ts — Validación de variables de entorno críticas al arranque.
 * Si alguna variable está ausente o malformada, Next.js falla en el boot
 * antes de conectar a la base de datos o exponer rutas HTTP.
 */
import { z } from "zod";

// Schema estricto: solo las variables requeridas en Fase 1
const envSchema = z.object({
  DATABASE_URL: z
    .string({ required_error: "DATABASE_URL es obligatoria" })
    .url({ message: "DATABASE_URL debe ser una URL válida (postgresql://...)" }),

  NEXTAUTH_SECRET: z
    .string({ required_error: "NEXTAUTH_SECRET es obligatoria" })
    .min(32, { message: "NEXTAUTH_SECRET debe tener al menos 32 caracteres" }),

  NEXTAUTH_URL: z
    .string({ required_error: "NEXTAUTH_URL es obligatoria" })
    .url({ message: "NEXTAUTH_URL debe ser una URL válida (http://...)" }),

  NODE_ENV: z.enum(["development", "test", "production"], {
    errorMap: () => ({
      message: "NODE_ENV debe ser development | test | production",
    }),
  }),

  // Fase 2.5 — Error Tracking Sentry (opcional en desarrollo/test)
  SENTRY_DSN: z
    .string()
    .url({ message: "SENTRY_DSN debe ser una URL válida" })
    .optional(),

  // Fase 4 — COPPA, Consentimiento & Retención (edad mínima sin tutor)
  GUARDIAN_CONSENT_AGE: z.coerce.number().default(14),

  // Fase 5 — Redis Rate Limiting (opcional en dev/test, obligatorio en production)
  UPSTASH_REDIS_REST_URL: z
    .string()
    .url({ message: "UPSTASH_REDIS_REST_URL debe ser una URL válida" })
    .optional(),

  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

  // Fase 8 — Clave AES-256-GCM para cifrar secretos de API keys (32 bytes en hex)
  ENCRYPTION_KEY: z
    .string()
    .regex(/^[0-9a-f]{64}$/, "ENCRYPTION_KEY debe ser 32 bytes hex (64 chars)")
    .optional(),

  // Fase 9 — Emails Transaccionales (Resend)
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.string().email("RESEND_FROM_EMAIL debe ser un email válido").optional(),
}).superRefine((data, ctx) => {
  if (data.NODE_ENV === "production") {
    if (!data.UPSTASH_REDIS_REST_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "UPSTASH_REDIS_REST_URL es obligatoria en production",
        path: ["UPSTASH_REDIS_REST_URL"],
      });
    }
    if (!data.UPSTASH_REDIS_REST_TOKEN) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "UPSTASH_REDIS_REST_TOKEN es obligatoria en production",
        path: ["UPSTASH_REDIS_REST_TOKEN"],
      });
    }
    if (!data.ENCRYPTION_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "ENCRYPTION_KEY es obligatoria en production",
        path: ["ENCRYPTION_KEY"],
      });
    }
    if (!data.RESEND_API_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "RESEND_API_KEY es obligatoria en production",
        path: ["RESEND_API_KEY"],
      });
    }
  }
  if (data.RESEND_API_KEY && !data.RESEND_FROM_EMAIL) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "RESEND_FROM_EMAIL es obligatoria si RESEND_API_KEY está presente",
      path: ["RESEND_FROM_EMAIL"],
    });
  }
});

// Parseo seguro: lanza en boot, no en runtime de petición
const _parsed = envSchema.safeParse(process.env);

if (!_parsed.success) {
  const issues = _parsed.error.issues
    .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
    .join("\n");

  // Error legible en logs de contenedor y CI
  throw new Error(
    `\n[env] Variables de entorno inválidas o ausentes:\n${issues}\n` +
      `Revisa .env.example para los valores requeridos.\n`
  );
}

// Exportamos el objeto validado y tipado — sin acceso directo a process.env en el resto de la app
export const env = _parsed.data;

