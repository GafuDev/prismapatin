# Security & Vulnerability Management — Prisma Patín

## Política

- **CI audit:** `npm audit --audit-level=high --omit=dev` (solo producción).
- **Audit dev:** `npm audit` mensual manual, no bloquea merge.
- **Actualizaciones:** críticas de producción → fix inmediato; dev-only → se agrupan en sprint de deps.

## Vulnerabilidades aceptadas

Todas las siguientes son **devDependencies** o requieren breaking changes que romperían la app/tests. Documentadas para auditoría futura.

### Grupo A — Vitest ecosystem (críticas, dev-only)

**Paquetes:** `vitest`, `tinypool`, `@vitest/coverage-v8`, `@vitest/mocker`, `vite`, `esbuild`
**Severidad:** critical
**Vector:** RCE vía prototype pollution en opciones de worker, path traversal en mocks, XSS en dev server.
**Por qué NO se arregló:** requiere Vitest 5 (salto de 3 majors desde 2.1). Rompería los 121 tests por deprecations de API (`vi.fn`, `mockImplementation`, etc).
**Mitigación:** Vitest solo se ejecuta en CI y local, con tests controlados por el equipo. Nunca en producción, nunca con inputs externos.
**Revisión pendiente:** v2.1.10 (migrar a `esbuild.jsx: automatic`) + actualización a Vitest 5 en un sprint dedicado.

### Grupo B — Next.js internals (high, sin fix upstream)

**Paquete:** `postcss` (via `next` interno)
**Vector:** XSS y arbitrary file read en sourceMappingURL.
**Por qué NO se arregló:** requiere Next 16 (breaking). Todo nuestro CSS es estático y controlado por el equipo. No procesamos CSS de usuarios.
**Revisión pendiente:** cuando Next 16 sea estable.

### Grupo C — React Email ecosystem (moderate, sin fix upstream)

**Paquete:** `deepmerge` (via `@react-email/render` → `html-to-text`)
**Vector:** Prototype poisoning en merge de objetos.
**Por qué NO se arregló:** sin fix upstream. Migración al paquete `react-email` unificado está en V2.5.
**Mitigación:** Templates de email usan props tipadas (Zod). No mergea inputs de usuarios.

### Grupo D — Prisma config (high, resuelto con override)

**Paquete:** `deepmerge-ts` (via `@prisma/config`)
**Estado:** override a `^8.0.0` aplicado en `package.json`. Verificado con `prisma generate` + `prisma validate` post-instalación.
**Fallback:** si el override rompe `prisma generate` en el futuro, eliminar override y documentar aquí como MITIGATE.

## Verificación periódica

```bash
# Producción (bloquea CI si hay highs/criticals)
npm audit --audit-level=high --omit=dev

# Dev (solo informativo)
npm audit