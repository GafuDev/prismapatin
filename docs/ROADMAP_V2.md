# 🗺️ ROADMAP FINAL — PRISMA PATÍN

**Última actualización:** 2026-11-07
**Estado base:** v1.0 cerrada al 100% (13/13 fases, 117 tests, build verde, Docker healthy, commit `1ca3512`).
**Documento maestro:** reemplaza ROADMAP_FINAL.md, ROADMAP_GAMIFICACION.md, skill.md, phase-*.md y REGLAS_GAMIFICACION.md previos.

---

## 📋 ESTADO BASE (v1.0) — NO TOCAR

Plataforma multi-tenant funcional con:
- Auth NextAuth + JWT (tenantId + role)
- Gamificación completa (niveles 1-20, 8 badges, 7 títulos, misiones DAILY/WEEKLY/SPECIAL, rachas, ranking por tenant, temporadas)
- Muro de Logros con soft-delete + moderación
- Webhook HMAC-SHA256 + AES-256-GCM (integración app deportiva)
- COPPA: tokens de consentimiento, purga 30d, retención
- Emails transaccionales (Resend + React Email)
- Backup PostgreSQL cifrado (GPG AES-256) + S3
- Rate limiting distribuido (Upstash + fallback memoria)
- Observabilidad (Logger v2 + Sentry + correlationId)
- Docker multi-stage + docker-compose staging
- CI/CD: 5 jobs + Playwright 4 tests

**Stack:** Next.js 15.5 App Router · Prisma 7.8 · PostgreSQL 16 · Turborepo · Tailwind v4 · NextAuth · Docker · Vitest 2.1 · Playwright.

---

## 🧠 SKILL DE OPERACIÓN (vinculante para TODAS las IAs)

### Protocolo de ahorro de tokens
1. **Cero preámbulo.** No "Entiendo", no "Voy a", no "Aquí tienes". Empieza con el primer archivo.
2. **Cero re-exploración.** El contexto mínimo de cada fase es la verdad. Si falta algo → `❓ VERIFICAR` en 1 línea.
3. **Cero teoría.** Solo tablas, checklists, código.
4. **Diff > código completo.** Si un bloque no cambia, `SIN CAMBIOS`.
5. **≤400 líneas de output.** Si excede → divide en `Parte 1/N` y espera `"continúa"`.
6. **Cierre obligatorio:** `[SIGUIENTE: <acción>]`.
7. **Modo de operación:** APLICA archivos directamente con filesystem. Si no puedes → `❌ SIN ACCESO A FILESYSTEM` en la primera línea.

### Reglas de código
- ≤300 líneas por archivo. Si crece → dividir.
- ≤20 líneas por función. Extraer si crece.
- Comentarios español (por qué), código inglés.
- TypeScript estricto. `import type` para imports de solo-tipos (`@typescript-eslint/consistent-type-imports`).
- **JSX → `.tsx` obligatorio** + `import * as React from "react"` al inicio (Vitest classic JSX runtime).
- Solo **npm**. Prohibido pnpm/yarn.
- Tests los escribe la IA, los ejecuta el humano.

### Seguridad obligatoria
- Zod en todo input. `safeParse`, nunca `parse` crudo.
- `tenantId` derivado de sesión o ApiKey verificada. Nunca del cliente.
- Sin `dangerouslySetInnerHTML`, sin `eval`, sin código dinámico.
- Sanitización de errores: cliente recibe código genérico. Log interno conserva detalle.
- Secretos en `env.ts` validados. NO hardcodear.
- `crypto.timingSafeEqual` para comparaciones de firma.

### Cláusulas de bloqueo
- NO romper funcionalidad existente.
- NO agregar librerías sin justificación (≤1 línea).
- NO dejar TODOs, `console.log`, código muerto.
- NO avanzar con tests rojos.
- NO `@ts-ignore`, `eslint-disable` sin justificación explícita.

---

## 📦 FASES v2.0

### 🚀 SPRINT 1 — Deploy + Alerting (V2.1-V2.3)

**Objetivo:** Pasar de "corre en local" a "corre en VPS accesible por URL".

| ID | Tarea | Horas | Modelo |
|---|---|---|---|
| V2.1 | Deploy staging en VPS (Hetzner CX11) con Docker Compose | 4h | Gemini |
| V2.2 | Deploy prod con dominio + HTTPS (Caddy auto-cert) | 2h | Gemini |
| V2.3 | Alerting Sentry → Slack + UptimeRobot | 2h | Gemini |

**Entregables:**
- `docs/ops/DEPLOY_STAGING.md` (runbook)
- `docs/ops/DEPLOY_PROD.md` (runbook + rollback)
- `docs/ops/ALERTING.md`
- `scripts/setup-staging.sh`, `scripts/setup-prod.sh` (idempotentes)
- `docker-compose.prod.yml` (hardening: DB no expuesta, restart always, límites CPU/RAM)
- `.github/workflows/deploy-prod.yml` (workflow_dispatch con doble confirmación)
- `apps/web/lib/alerting.ts` (wrapper Slack webhook + Resend email)
- `apps/web/__tests__/alerting.test.ts` (3 casos)
- Env: `SLACK_ALERT_WEBHOOK_URL`, `ALERT_EMAIL_TO`

**Done criteria:**
- `staging.prismapatin.cl` accesible con Basic Auth.
- Deploy prod automatizado por GitHub Action manual.
- Error crítico en prod → alerta en Slack en <30s.

---

### 🔒 SPRINT 2 — Compliance bloqueante (V2.4-V2.6)

**Objetivo:** Cerrar deudas que impiden invitar patinadoras reales.

| ID | Tarea | Horas | Modelo |
|---|---|---|---|
| V2.4 | Auditoría npm: fix 5 criticals + 12 highs | 3h | **Claude** |
| V2.5 | Migración `@react-email/*` → `react-email` unificado | 2h | Gemini |
| V2.6 | Backups reales a S3 + restore drill documentado | 2h | Gemini |

**Entregables:**
- `package.json` sin vulnerabilidades críticas (`npm audit --audit-level=moderate` limpio).
- `apps/web/emails/*` migrados al paquete `react-email`.
- `.github/workflows/db-backup.yml` probado contra S3 real (no dry-run).
- `docs/ops/RESTORE_DRILL.md` ejecutado al menos una vez.
- `apps/web/__tests__/backup-restore.test.ts` corrido con `pg_dump` en CI (job separado con Postgres service).

**Done criteria:**
- `npm audit` → 0 críticos, 0 high.
- Restore verificado: dump de ayer → DB limpia → app funciona.

---

### 💜 SPRINT 3 — Avatar + UX (V2.7-V2.11)

**Objetivo:** Cerrar la feature de avatar circular + mejoras emocionales.

| ID | Tarea | Horas | Modelo |
|---|---|---|---|
| **V2.7** | **Avatar Circular con Upload Seguro** | 5h | Gemini |
| V2.8 | `emitIfMilestone` para LEVEL_UP + más triggers | 2h | Gemini |
| V2.9 | Emails producción reales (verificación tutor + racha) | 3h | Gemini |
| V2.10 | Weekly summary email a tutores (domingos) | 3h | Gemini |
| V2.11 | E2E ampliado (feed + consent + webhook) | 3h | Gemini |

#### V2.7 — Avatar Circular (nueva feature)

**Objetivo:** Reemplazar las iniciales sobre gradiente por una imagen circular real.

**Modelo Prisma (solo campo nuevo, cero migración destructiva):**
```prisma
model Member {
  // ... existente ...
  avatarUrl String?  // URL en CDN/S3. Null = usar fallback de iniciales.
}
```
Reutiliza `User.image` (NextAuth) como campo espejo si hay vinculación.

**Sistema de upload:**
- `❓ VERIFICAR`: si Fase Media (F6 del skill original) está implementada.
  - Si sí → reutilizar `apps/web/app/api/media/upload/route.ts`.
  - Si no → crear `apps/web/app/api/members/[id]/avatar/route.ts` (POST).
- Validación:
  - MIME whitelist: `image/jpeg`, `image/png`, `image/webp`.
  - Tamaño máx: 2MB.
  - Dimensiones: 400x400 a 2000x2000 (validar con `sharp` o similar).
  - Nombre sanitizado: `{tenantId}/{memberId}-{timestamp}.webp`.
- Storage: S3/R2 con URL firmada. Fallback local `public/uploads/` en dev.
- Optimización: `sharp` → resize 512x512 + WebP quality 85 antes de subir.

**Componente reutilizable:**
- `apps/web/components/ui/Avatar.tsx` — `<Avatar src? fallback name size="sm|md|lg|xl" />`.
  - `src` presente → `<Image>` de Next.js (AVIF/WebP ya configurado en `next.config.mjs`).
  - `src` null → iniciales sobre gradiente (comportamiento actual del dashboard).
  - Estados: `loading` (skeleton circular), `error` (fallback a iniciales).

**Integración (reemplaza código existente sin romper):**
- `apps/web/app/dashboard/layout.tsx` — avatar header.
- `apps/web/app/dashboard/profile/page.tsx` — avatar grande del header de perfil.
- `apps/web/components/feed/FeedCard.tsx` — avatar del autor.
- `apps/web/app/dashboard/ranking/RankingList.tsx` — avatar por posición.
- `apps/web/components/members/MembersList.tsx` — avatar en lista.
- Formulario `/dashboard/settings` (si existe) o modal en `/dashboard/profile` — upload + preview + crop opcional (`react-easy-crop`, 1 dependencia justificada).

**Seguridad:**
- Solo el propio miembro (o COACH/ADMIN del tenant) puede subir/cambiar su avatar.
- Aislamiento: `avatarUrl` no puede ser de otro tenant (verificar en server action).
- Whitelist de dominios en `next.config.mjs` `images.remotePatterns` (solo CDN propio).
- Rate limit: 5 uploads/hora/miembro.

**Tests (`apps/web/__tests__/avatar.test.ts`):**
1. Rechaza MIME no whitelisted.
2. Rechaza tamaño >2MB.
3. Sube y retorna URL firmada válida.
4. Aislamiento: miembro A no puede cambiar avatar de miembro B.
5. Fallback a iniciales si `avatarUrl` es null.
6. Componente `Avatar` renderiza Image si src válido, iniciales si src null.

**Done criteria:**
- Upload + crop + resize funciona en `/dashboard/profile`.
- Avatar circular visible en 5 puntos de la app.
- Sin layout shift (dimensiones fijas).
- WCAG AA: `alt` descriptivo con nombre del miembro.

---

### 🎨 SPRINT 4 — PWA + Push (V2.12-V2.14)

| ID | Tarea | Horas | Modelo |
|---|---|---|---|
| V2.12 | PWA install (manifest + service worker + offline shell) | 4h | Gemini |
| V2.13 | Web Push notifications (reacciones + racha) | 4h | Gemini |
| V2.14 | Offline mode para `/dashboard/profile` (cache) | 3h | Gemini |

**Done criteria:**
- Instalable desde Chrome móvil.
- Funciona con red lenta (offline shell + cache del perfil).
- Push notif de reacción funciona con permiso del usuario.

---

### 📊 SPRINT 5 — Métricas + Admin (V2.15-V2.18)

| ID | Tarea | Horas | Modelo |
|---|---|---|---|
| V2.15 | Dashboard insights (`/dashboard/insights`) — métricas del club | 6h | Gemini |
| V2.16 | Export CSV para coaches (members + progress) | 2h | Gemini |
| V2.17 | Admin multi-tenant (alta de nuevos clubes via CLI o UI super-admin) | 5h | Gemini |
| V2.18 | API pública `/api/v1` documentada con OpenAPI | 6h | Gemini |

**Done criteria:**
- Coach ve KPIs reales del club (miembros activos, XP promedio, top skills, retención).
- Onboarding de segundo tenant documentado y ejecutable.
- API pública consumible por apps externas con API key (reutiliza `ApiKey` de F8).

---

### 🤖 SPRINT 6 — IA (V2.19-V2.20)

| ID | Tarea | Horas | Modelo |
|---|---|---|---|
| V2.19 | Diseño de IA entrenamiento personalizado | 3h | **Claude** |
| V2.20 | Implementación (prompt → misión custom por miembro) | 8h | Gemini |

**Done criteria:**
- Coach puede generar misión personalizada por patinadora con base en historial.
- Costo por llamada <$0.01 (usar modelo económico).
- Cacheo de prompts + rate limit.

---

## ⚖️ v2.1 — COMPLIANCE & OPS (post-v2.0)

Estas tareas no van al sprint v2.0. Se ejecutan después, cuando v2.0 esté en producción real.

| ID | Tarea | Horas | Prioridad |
|---|---|---|---|
| V2.1.1 | **Data retention policy** documentada (posts, logs, backups, avatars) | 3h | Alta |
| V2.1.2 | **Derecho de acceso/portabilidad** (`/api/v1/me/export` → JSON con todos los datos del usuario) | 4h | Alta |
| V2.1.3 | **Onboarding de nuevos clubes** (CLI + checklist) | 4h | Media |
| V2.1.4 | **SLA / uptime monitoring** (Better Stack o UptimeRobot) | 1h | Alta |
| V2.1.5 | **Chaos test de restore real** (backup de ayer → DB limpia → app funciona) | 2h | Alta |
| V2.1.6 | **Upstash Edge fix** (`export const runtime = "nodejs"` en middleware o cliente Edge) | 2h | Media |
| V2.1.7 | **WCAG AA auditoría completa** (Lighthouse + axe-core) | 4h | Media |
| V2.1.8 | **`noindex` en `/auth/consent`** | 15min | Baja |
| V2.1.9 | **Fix `create-api-key.ts` ESM** (`require.main` → `import.meta.url`) | 1h | Baja |
| V2.1.10 | **Migrar Vitest a `esbuild.jsx: "automatic"`** (elimina `import React` obligatorio) | 1h | Baja |

---

## 🔧 DEUDA TÉCNICA CONSOLIDADA

| # | Deuda | Severidad | Sprint |
|---|---|---|---|
| 1 | npm audit: 5 critical + 12 high | 🔴 Crítica | V2.4 |
| 2 | `@react-email/*` deprecated (20 paquetes) | 🟠 Alta | V2.5 |
| 3 | Staging no desplegado (solo config local) | 🔴 Crítica | V2.1 |
| 4 | Sentry sin alerting (solo captura) | 🟠 Alta | V2.3 |
| 5 | Backups sin S3 real + sin restore drill | 🔴 Crítica | V2.6 |
| 6 | Test backup-restore `[skipped]` en CI | 🟡 Media | V2.6 |
| 7 | `emitIfMilestone` sin LEVEL_UP trigger | 🟡 Media | V2.8 |
| 8 | Upstash `process.version` en Edge | 🟡 Media | V2.1.6 |
| 9 | Avatar con iniciales hardcoded (no imagen) | 🟠 Alta | V2.7 |
| 10 | E2E solo cubre auth+dashboard+missions | 🟠 Alta | V2.11 |
| 11 | Vitest classic JSX (import React obligatorio) | 🟢 Baja | V2.1.10 |
| 12 | `create-api-key.ts` ESM roto | 🟢 Baja | V2.1.9 |
| 13 | `/auth/consent` indexable por SEO | 🟢 Baja | V2.1.8 |

---

## 💰 PRESUPUESTO CLAUDE vs GEMINI

| Categoría | Modelo | Justificación |
|---|---|---|
| Criptografía, seguridad, auditoría npm | 🔵 **Claude** | Rigor crítico |
| Diseño de IA/prompts complejos | 🔵 **Claude** | Razonamiento profundo |
| UI, CRUD, docs, refactors, templates | 🟢 Gemini | Boilerplate |
| Deploy, Docker, CI/CD, scripts ops | 🟢 Gemini | No hay riesgo cripto |
| Debug puntual de errores raros | 🔵 **Claude** | Contexto completo |

**Fases reservadas para Claude:** V2.4 (3h), V2.19 (3h), bugs imprevistos (5h colchón).
**Total Claude v2.0:** ~11h ≈ **15% de cuota**.
**Total Gemini v2.0:** ~40h.

---

## ✅ DEFINITION OF DONE v2.0

- [ ] Staging y prod desplegados con URL real + HTTPS.
- [ ] `npm audit` sin críticos ni high.
- [ ] Emails reales enviados a tutores.
- [ ] Backups cifrados en S3 + restore drill exitoso.
- [ ] Alerting Slack activo con error crítico → notifica <30s.
- [ ] Avatar circular con upload seguro en 5 puntos de la UI.
- [ ] PWA instalable + push notif funcional.
- [ ] Dashboard de insights con KPIs del club.
- [ ] API pública `/api/v1` con OpenAPI.
- [ ] Admin de tenants con onboarding documentado.
- [ ] 150+ tests (117 actuales + 30 v2.0).
- [ ] Cero deudas de severidad 🔴 Crítica.

---

## 🎯 ORDEN DE EJECUCIÓN

```
Sprint 1 (V2.1-V2.3)   ← EMPEZAR AQUÍ (prompt listo)
    ↓
Sprint 2 (V2.4-V2.6)   ← Cierra compliance bloqueante
    ↓
Sprint 3 (V2.7-V2.11)  ← Avatar + retención emocional
    ↓
Sprint 4 (V2.12-V2.14) ← PWA
    ↓
Sprint 5 (V2.15-V2.18) ← Métricas + API
    ↓
Sprint 6 (V2.19-V2.20) ← IA
    ↓
v2.1 (Compliance & Ops) ← Post v2.0
```

**No avanzar de sprint sin verde del anterior.**

---

## 📘 DOCUMENTOS QUE ESTE ROADMAP REEMPLAZA

Al confirmar la ejecución de V2.1, borrar del repo:
- `ROADMAP_FINAL.md`
- `ROADMAP_GAMIFICACION.md`
- `skill.md`
- `REGLAS_GAMIFICACION.md`
- `docs/phases/phase-01-design-system.md` hasta `phase-10-ci-cd.md`

Sobreviven (referencia histórica):
- `README.md` (bitácora append-only)
- `docs/ops/RESTORE_DRILL.md`
- `docs/ops/DEPLOY_STAGING.md`, `DEPLOY_PROD.md`, `ALERTING.md` (nuevos)
- `docs/api/SPORTS_WEBHOOK.md`
- Este `ROADMAP_v2.md`

---

## 🎯 PROMPT MAESTRO — V2.1-V2.3 (LISTO PARA EJECUTAR)

[Ver siguiente sección del chat — ya lo tienes preparado y aprobado]

---

## 📌 Sprint C — Post-producción (backlog pre-lanzamiento)

Ítems diferidos desde `ROADMAP_PRELAUNCH.md` para después del lanzamiento inicial:

- **C1 — Feed badges**: contador de nuevas acciones en el feed (reacciones / comentarios no vistos).
- **C2 — Counters de nuevas misiones/temporadas**: indicadores numéricos de misiones o temporadas nuevas sin revisar para deportistas.
- **A3-backlog — Auto check-in / aprobación de asistencia**: exponer UI para `selfCheckInAction` (deportista) y flujo opcional de aprobación/confirmación por `COACH` (actualmente `COACH`/`ADMIN`/`OWNER` crean y editan filas de `Attendance` directamente desde `AttendanceModal`).

---

**Fin del ROADMAP_v2.md**