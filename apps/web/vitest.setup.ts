/**
 * vitest.setup.ts — Carga variables de entorno mínimas para tests.
 * Evita que env.ts explote al validar cuando corremos la suite.
 *
 * NODE_ENV lo gestiona Vitest internamente (= "test"); no se sobrescribe
 * porque @types/node lo declara como readonly.
 */
process.env.DATABASE_URL ??= "postgresql://test:test@localhost:5432/test";
process.env.NEXTAUTH_SECRET ??= "test-secret-de-al-menos-32-caracteres-ok";
process.env.NEXTAUTH_URL ??= "http://localhost:3000";
process.env.ENCRYPTION_KEY ??= "a".repeat(64);