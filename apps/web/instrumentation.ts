/**
 * instrumentation.ts — Hook de arranque de Next.js 15.
 *
 * Valida las variables de entorno al iniciar el server runtime (dev/start).
 * NO se ejecuta durante `next build`, permitiendo builds sin env reales.
 *
 * Patrón oficial: https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./env");
  }
}