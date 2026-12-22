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

### Grupo B/E — Next.js internals (`postcss`) — RESUELTO / `critters` (`css-what`, moderate)

**Paquetes resueltos:** `postcss` (`^8.5.35` via `overrides`), `next` (`^15.5.31`).
**Estado:** ✅ **RESUELTO** para severidad High/Critical sin migrar a Next 16.
**Moderada aceptada:** `css-what` (`6.x`, vía `css-select` → `critters` en `optimizeCss: true` durante `next build`). `css-what@8.1.0` es ESM-only y rompe `require('css-what')` en `css-select` (CJS). Mitigación: `critters` solo procesa hojas CSS propias generadas en tiempo de compilación, nunca selectores ni CSS provenientes del usuario.

### Grupo F — Dependencias transitivas de producción (`cross-spawn`, `effect`, `ws`, `engine.io`, `mysql2`) — RESUELTO

**Estado:** ✅ **RESUELTO** (AUD-003 y verificación Fase 9) mediante `overrides` (`cross-spawn@^7.1.2`, `effect@^3.22.6`, `ws@^8.23.4`, `engine.io@^6.6.13`, `mysql2@^3.27.0`), reubicación de `prisma` CLI en `devDependencies` de `@repo/db` y alineación de `@prisma/config@^7.8.0` / `dotenv@^17.4.2` (AUD-027). Resultado de `npm audit --audit-level=high --omit=dev`: **exit 0 (0 critical, 0 high; 3 moderate `css-what` en `critters` documentadas arriba)**.

### Grupo C — React Email ecosystem (RESUELTO en V2.5)

**Estado:** ✅ **RESUELTO** — migrado a `react-email@^6.11.11` unificado. `deepmerge` eliminado del árbol (`npm ls deepmerge` → empty).
**Fecha de resolución:** 2026-11-10 (V2.5).

### Grupo D — Prisma config (high, resuelto con override)

**Paquete:** `deepmerge-ts` (via `@prisma/config`)
**Estado:** override a `^8.0.0` aplicado en `package.json`. Verificado con `prisma generate` + `prisma validate` post-instalación.
**Fallback:** si el override rompe `prisma generate` en el futuro, eliminar override y documentar aquí como MITIGATE.

### Grupo E — Next.js internal (high/moderate, requiere Next 16)

**Paquetes:** `next` (moderate), `postcss` (high) — ambos transitivos de `next@15.x`.
**Vector:** XSS en sourceMappingURL, arbitrary file read.
**Por qué NO se arregló:** requiere Next 16 (breaking). Todo nuestro CSS es estático y propio; no procesamos CSS de usuarios.
**Mitigación:** CSS controlado por el equipo. No hay superficie de ataque real.
**Revisión pendiente:** cuando Next 16 sea LTS estable y podamos migrar sin romper el App Router.

## Verificación periódica

```bash
# Producción (bloquea CI si hay highs/criticals)
npm audit --audit-level=high --omit=dev

# Dev (solo informativo)
npm audit
```

## Histórico

| Fecha             | Criticals (prod) | Highs (prod)              | Acción                                                                          |
| ----------------- | ---------------- | ------------------------- | ------------------------------------------------------------------------------- |
| 2026-11-09 (V2.4) | 5 → **0**        | 14 → **1** (postcss/Next) | Overrides `zod@^4.6.7`, `deepmerge-ts@^8.0.0` + MITIGATE documentado            |
| 2026-11-10 (V2.5) | **0**            | **1** (postcss/Next)      | Migración `react-email` unificado: eliminación completa de moderate `deepmerge` |
| 2026-11-10 (V2.6) | **0**            | **1** (postcss/Next)      | Backups cifrados a S3 verificados mensualmente y drill en CI efímero            |
| 2026-12-20 (AUD-003) | **0**         | **0** (exit 0 en CI)      | Next `15.5.31` + overrides `cross-spawn`, `effect`, `postcss`, `ws`, `engine.io` |
| 2026-11-10 (V2.5) | 0                | 1 (postcss/Next)          | 1 → 0 (deepmerge eliminado)                                                     | `react-email@^6.11.11` unificado |

## Referencias

- **Advisories consultados:** GHSA-gcqx-w48m-w2h4 (deepmerge), GHSA-6g55-p6wh-862q (postcss), GHSA-qx2v-qp2m-jg93 (postcss XSS), GHSA-5gmw-xhrv-c9v3 (tinypool), GHSA-mrhx-c7xc-m3w5 (zod).
- **Roadmap activo:** `ROADMAP_v2.md` → Sprint V2.5 = migración `react-email` unificado.
- **CI workflow:** `.github/workflows/ci.yml` job `security` corre `npm audit --audit-level=high --omit=dev`.

### CSP unsafe-eval / unsafe-inline (V2.10)

- **Severidad:** Media.
- **Riesgo:** XSS si un atacante logra inyectar HTML con script inline.
- **Mitigación actual:** sanitización de inputs (Zod), CSP restrictivo en todo lo demás, no render de HTML de usuarios.
- **Revisión:** V2.10 — migrar a CSP con nonces via middleware.
