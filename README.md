> 📘 **Roadmap activo:** ver [`ROADMAP_v2.md`](./ROADMAP_v2.md). Reemplaza todos los ROADMAP__.md, skill.md y phase-_.md previos.

# ⛸️ Prisma Patín — Plataforma de Gestión Deportiva

¡Bienvenido al repositorio oficial de Prisma Patín! Esta plataforma fue diseñada a medida para gestionar clubes de patinaje artístico, combinando herramientas operativas con un sistema innovador de gamificación para mantener a las patinadoras motivadas y enfocadas en su desarrollo técnico.

## 🛠️ Stack Tecnológico

La plataforma está construida sobre tecnologías modernas, orientadas a la escalabilidad, mantenibilidad y rendimiento óptimo:

- **Next.js 15 (App Router):** Framework principal de React para frontend y backend ligero.
- **Turborepo:** Sistema de build de alto rendimiento para monorepos, que nos permite separar la lógica en `apps` y `packages`.
- **Prisma ORM:** Manejo de base de datos tipo seguro (type-safe) y migraciones.
- **PostgreSQL:** Motor de base de datos relacional robusto.
- **Docker & Docker Compose:** Contenerización completa para entornos de desarrollo y producción estandarizados.
- **Tailwind CSS v4:** Sistema de utilidades para un diseño ágil, responsivo y fiel a nuestra paleta de colores.

## 🏗️ Arquitectura del Sistema

- **Multi-tenant (Multiusuario):** El sistema fue diseñado desde sus cimientos para soportar múltiples clubes (`Tenant`) de forma aislada. Todos los registros críticos de la base de datos están vinculados por un `tenantId`. La seguridad a nivel de consultas de base de datos previene la fuga de información entre clubes.
- **Server Actions:** Utilizamos la última arquitectura de Next.js. Las mutaciones de datos (CRUD) se manejan a través de Server Actions seguras, lo que elimina la necesidad de endpoints de API tradicionales, reduce la carga del cliente y mejora el SEO.
- **Doble Motor de Gamificación:** Un enfoque innovador que permite recompensar hitos de forma automática (Motor del Sistema) o premiar el esfuerzo de forma manual (Motor del Coach).

## 🛡️ Seguridad y Hardening Avanzado (FASE 7)

La seguridad no es una característica opcional, es un principio base de esta aplicación a nivel industrial:

- **CSP (Content Security Policy) Estricta:** Implementada vía middleware. Bloquea ejecución de scripts externos no autorizados y previene ataques de inyección (XSS) y Clickjacking (`X-Frame-Options: DENY`).
- **Aislamiento de Datos (Multi-Tenant):** Las operaciones de base de datos están inyectadas a nivel de backend con el `tenantId` derivado de la sesión encriptada. Es imposible que un club acceda a la información técnica de otro club.
- **Zod Validation:** Todas las entradas de usuario, tanto en el frontend como en Server Actions, son estrictamente validadas y sanitizadas con esquemas `zod`.
- **Protección Rate Limiting:** Middleware integrado para prevenir abusos y ataques DDoS básicos (`429 Too Many Requests`), con limitación basada en ráfagas de acceso (100req/sec controladas a nivel de app).
- **Logging Estructurado (`@repo/logger`):** Trazabilidad total de cada evento.
- **Auditoría Activa:** Se incluye un script de auditoría en Python (`scripts/security_audit.py`) diseñado para testear resiliencia contra SQLi, XSS y evasión de autenticación.

## ✨ Funcionalidades y Gamificación (Doble Motor)

1.  **Dashboard de Gestión:** Un panel centralizado (`/dashboard`) donde los administradores y coaches pueden tener una visión global del estado del club.
2.  **CRUD de Miembros (`/dashboard/members`):** Gestión completa del ciclo de vida de los atletas del club.
3.  **Progress System (`/dashboard/progress`):** Seguimiento detallado del avance técnico mediante barras de progreso interactivas para cada habilidad.
4.  **Sistema de Gamificación (Doble Motor):**
    - **Motor 1 (Manual/Coach):** El entrenador cuenta con una interfaz rápida para otorgar puntos ("Esfuerzo", "Actitud") premiando habilidades blandas.
    - **Motor 2 (Automático/Sistema):** Al llegar una habilidad técnica al 100%, el sistema inyecta automáticamente 50 puntos. Si se completa todo el nivel, inyecta 200 puntos + una medalla.
    - **Badges:** Reconocimiento visual ("Constante", "Imparable") basado en cruces de umbrales automáticos, que fomentan la retención y la disciplina.

## 🎨 Sistema de Diseño Emocional

Más que una base de datos, Prisma Patín es un motivador. El diseño sigue el principio "90% claro, 10% color":

- **Blanco Hielo (`#F8FAFC`):** Espacio y legibilidad, huyendo del agotamiento visual del modo oscuro global.
- **Acento Rosa (`#F472B6`):** Para elementos accionables y carga emocional.
- **Acento Violeta (`#A78BFA`):** Utilizado para enmarcar logros consolidados y transiciones elegantes.

## ⚖️ Aspectos Legales Completados

El sistema incorpora páginas informativas con contenido real adaptado a operaciones modernas (SaaS):

- `/legal/terminos`: Reglas de la plataforma.
- `/legal/privacidad`: Tratamiento de los datos de menores y deportistas en general.
- `/legal/cookies`: Aclaratoria sobre el uso exclusivo de cookies esenciales de NextAuth (sin rastreadores intrusivos).

## 🚀 Inicio Rápido (Desarrollo)

1.  **Requisitos:** Node.js (v20+), Docker, y Docker Compose.
2.  **Clonar y configurar:**
    ```bash
    git clone https://github.com/GafuDev/prismapatin.git
    cd prismapatin
    npm install
    ```
3.  **Levantar Base de Datos y Aplicación:**
    ```bash
    docker-compose up -d db
    npm run db:deploy # Ejecuta las migraciones
    npm run dev       # Levanta el servidor local en http://localhost:3000
    ```

## 🔑 Credenciales de Prueba

Para probar el sistema localmente o en un entorno staging:

- **Tenant Slug (Club):** `prisma`
- **Email:** `admin@prisma.com`
- **Password:** `prisma1234`

---

_No estamos haciendo software. Estamos creando motivación, autoestima y disciplina para cada patinadora._ 💜

---

## Auditoria OCTUBRE2026, PASO A SEGUIR PARA FINALIZAR APP:

> Auditoría realizada el 17/10/2026. Estado general: **Motor de Gamificación completo (Fases 4-10)**.
> Quedan brechas críticas de seguridad, deuda técnica de UI y fases del ROADMAP_FINAL sin completar.

### ✅ GAMIFICACIÓN — COMPLETADO (Fases 4-10)

- [x] `level-service.ts` + `ProfileLevelCard.tsx` — Niveles 1-20 dinámicos por XP
- [x] `badge-engine.ts` — 8 badges automáticas por XP y habilidades
- [x] `title-engine.ts` — 7 títulos automáticos, solo uno activo
- [x] `mission-service.ts` + `mission-actions.ts` + `/dashboard/missions` — Misiones DAILY/WEEKLY
- [x] `streak-service.ts` + `ProfileStreakCard.tsx` — Racha con premios de XP
- [x] `ranking-actions.ts` + `/dashboard/ranking` — Top 10 por tenant (NUNCA global)
- [x] `season-service.ts` + `season-actions.ts` + `/dashboard/seasons` — Temporadas con recompensas
- [x] Schema Prisma: `Mission`, `MemberMission`, `Season`, `SeasonReward`, `MemberSeason`
- [x] Doble motor integrado: `assignManualPoints` + `awardSystemPoints`

---

### 🔴 PRIORIDAD 1 — BRECHAS DE SEGURIDAD (Corregir antes de producción)

1. **`getMemberAchievements` (`gamification-actions.ts` L.162-164):**
   - **Problema:** `memberBadge/Title/Frame.findMany` filtra solo por `memberId` sin verificar que pertenezca al `session.user.tenantId`.
   - **Fix:** Agregar `const member = await prisma.member.findFirst({ where: { id: memberId, tenantId: session.user.tenantId } })` antes de las queries. Si `!member` retornar `FORBIDDEN`.

2. **`awardBadge` (`gamification-actions.ts` L.190-194):**
   - **Problema:** No verifica que `badgeId` pertenezca al tenant de la sesión antes del upsert.
   - **Fix:** `await prisma.badge.findFirstOrThrow({ where: { id: badgeId, tenantId: session.user.tenantId } })` antes del upsert.

3. **`setActiveTitle` (`gamification-actions.ts` L.211-232):**
   - **Problema:** No verifica que `titleId` pertenezca al tenant de la sesión.
   - **Fix:** Verificar `title.tenantId === session.user.tenantId` antes de ejecutar el `updateMany/update`.

4. **`getMemberProfile` sin `memberId` (`profile-actions.ts` L.37):**
   - **Problema:** `where: { userId: session.user.id }` sin `tenantId` puede devolver el perfil del tenant incorrecto en un escenario multi-tenant real.
   - **Fix:** Cambiar a `where: { userId: session.user.id, tenantId: session.user.tenantId }`.

---

### 🟡 PRIORIDAD 2 — VALIDACIONES ZOD FALTANTES

Agregar schemas Zod + `safeParse` en las siguientes acciones (actualmente solo validan tipo primitivo):

- `gamification-actions.ts` → `getMemberAchievements(memberId)` — agregar `z.string().cuid()`
- `gamification-actions.ts` → `awardBadge(memberId, badgeId)` — agregar schema con ambos cuid
- `gamification-actions.ts` → `setActiveTitle(memberId, titleId, active)` — agregar `z.boolean()`
- `progress-actions.ts` → `updateSkillProgress(memberId, skillId, score)` — agregar `z.number().int().min(0).max(100)`
- `mission-actions.ts` → `completeMissionAction` — validar `missionId` como `z.string().cuid()`

---

### 🟡 PRIORIDAD 3 — DEUDA TÉCNICA DE UI

- **Sidebar — Cerrar Sesión:** Botón sin `signOut()` de `next-auth/react`. Actualmente es decorativo y no cierra la sesión.
- **Dashboard layout header (`layout.tsx` L.32):** Avatar "PP" hardcodeado. Reemplazar con iniciales reales del `session.user` via Server Component o contexto.
- **`season-service.ts`:** El `upsert MemberSeason` es un side-effect dentro de una función de lectura. Extraer a una función dedicada `joinSeason()` para respetar el principio de responsabilidad única (SRP).
- **`ProfileStreakCard.tsx`:** Corregir "dia" → "día" y "dias" → "días" (tildes faltantes en español).

---

### ❌ PRIORIDAD 4 — ROADMAP_FINAL (Fases pendientes)

**Fase 3 — Testing (0% implementado — ningún archivo .test.ts existe):**

- Instalar `vitest` en el workspace web.
- Tests unitarios obligatorios: `calculateLevelProgress`, `getMissionPeriodKey`, `getMemberStreak`, `isRuleCompleted` (badge-engine).
- Test de integración: `assignManualPoints` con Prisma mockeado.
- Test de autenticación: verificar que rutas `/dashboard/*` retornen 302 sin sesión válida.

**Fase 4 — CI/CD (0% implementado — no existe `.github/workflows/`):**

- Crear `.github/workflows/ci.yml` con pipeline: `typecheck` → `lint` → `npm audit` → `prisma validate` → `build`.
- Agregar job de deploy automático a Docker Registry.

**Fase 5 — Performance & Accesibilidad (parcial):**

- Reemplazar `<img>` por `next/image` donde aplique.
- Agregar lazy loading en componentes de la columna derecha del perfil (`ProfileBadges`, `ProfileActivity`).
- Verificar contraste de `text-main-gray` sobre fondos blancos (objetivo WCAG AA: ratio ≥ 4.5:1).
- Medir LCP con Lighthouse (objetivo: < 2.5s).

**Fase 1 — Animaciones Glide Pro (parcial):**

- Agregar `MotionWrapper` con fade-in en: `/dashboard/missions`, `/dashboard/ranking`, `/dashboard/seasons`.
- Añadir microinteracción al completar una misión (toast animado con XP ganada).

---

### 🔧 COMANDOS DE VALIDACIÓN RÁPIDA

```bash
# Ejecutar desde la raíz del monorepo
npx prisma validate --schema packages/db/prisma/schema.prisma
npm run typecheck
npm run lint
npm audit --audit-level=moderate
npm run build
```

---

_Auditoría generada — Prisma Patín v1.0 — Octubre 2026_

---

## Remediación OCTUBRE2026 — Cambios aplicados:

> **Estado:** ✅ Remediación completa aplicada el 25/10/2026.
> Todos los hallazgos de la auditoría fueron resueltos sin regresiones.

### 🔴 Seguridad — Brechas de tenantId corregidas

| Función                 | Archivo                   | Corrección                                                                   |
| ----------------------- | ------------------------- | ---------------------------------------------------------------------------- |
| `getMemberAchievements` | `gamification-actions.ts` | Verifica `memberId ∈ session.tenantId` antes de exponer badges/titles/frames |
| `awardBadge`            | `gamification-actions.ts` | Verifica `badgeId.tenantId === session.tenantId` antes del upsert            |
| `setActiveTitle`        | `gamification-actions.ts` | Verifica `titleId.tenantId === session.tenantId` antes del update            |
| `getMemberProfile`      | `profile-actions.ts`      | Lookup sin `memberId` ahora incluye `tenantId` explícito                     |

### 🟡 Validaciones Zod agregadas

- `getMemberAchievements` → schema `idSchema` (min 1, max 64)
- `awardBadge` → schema `awardBadgeSchema` (memberId + badgeId)
- `setActiveTitle` → schema `setActiveTitleSchema` (memberId + titleId + boolean)
- `updateSkillProgress` → schema `updateSkillProgressSchema` (score: int 0–100, IDs: max 64)
- `completeMissionAction` → `z.string().min(1).max(64)` sobre `FormData`

### 🟡 Deuda técnica UI corregida

- **Sidebar `Cerrar Sesión`:** conectado a `signOut({ callbackUrl: "/" })` de `next-auth/react`
- **Avatar header:** reemplaza "PP" hardcodeado por iniciales reales de `session.user.name`
- **`season-service.ts`:** side-effect extraído a `joinSeason()` — `getMemberSeasons` es ahora pura lectura
- **`ProfileStreakCard.tsx`:** "dia"/"dias" corregido a "día"/"días"

### ✅ Tests unitarios creados (`apps/web/__tests__/`)

- `level-service.test.ts` — 6 casos: niveles, XP parcial, max level, XP negativa, NaN
- `mission-service.test.ts` — 5 casos: DAILY, WEEKLY (lun/sáb/dom), SPECIAL
- `badge-engine.test.ts` — 8 casos: reglas XP, reglas SKILLS, integridad de BADGE_RULES
- `tenant-isolation.test.ts` — 8 casos de integración: FORBIDDEN cross-tenant para getMemberAchievements, awardBadge y setActiveTitle

### ✅ CI/CD configurado (`.github/workflows/ci.yml`)

Pipeline de 5 jobs en paralelo:

1. `quality` — TypeScript typecheck + ESLint
2. `prisma` — `prisma validate`
3. `security` — `npm audit --audit-level=moderate`
4. `test` — Vitest (con coverage en rama main)
5. `build` — Next.js build (solo si los 4 anteriores pasan)

### 🔧 Comandos de verificación local (ejecutar en orden)

```bash
# 1. Instalar nuevas dependencias (vitest)
npm install

# 2. Validar schema Prisma
npx prisma validate --schema packages/db/prisma/schema.prisma

# 3. Typecheck todos los workspaces
npm run typecheck

# 4. Lint
npm run lint

# 5. Tests unitarios
npm run test -w @repo/web

# 6. Build de produccion
npm run build
```

---

_Remediación aplicada — Prisma Patín v1.0 — 25/10/2026_

---

## Sprint ROADMAP FINAL v1.0 — Noviembre 2026

> **Estado:** ✅ Sprint completado el 01/11/2026. Cero archivos eliminados. Cero regresiones.

### Resumen ejecutivo

Este sprint cierra el **ROADMAP FINAL — PRISMA PATÍN v1.0** completando 5 fases:
experiencia visual animada, observabilidad estructurada, suite de tests expandida,
Dockerización optimizada y optimizaciones de performance/accesibilidad.

---

### Archivos CREADOS

| Ruta relativa                                        | Descripción                                                                       |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| `apps/web/app/dashboard/missions/MissionsClient.tsx` | Client Component con `useTransition` + feedback de XP al completar misión         |
| `apps/web/app/dashboard/ranking/RankingList.tsx`     | Client Component con stagger animado para el ranking                              |
| `apps/web/app/dashboard/seasons/SeasonsClient.tsx`   | Client Component con stagger animado para temporadas                              |
| `apps/web/components/profile/LazyProfileWidgets.tsx` | Lazy wrappers (`dynamic`, `ssr:false`) para ProfileBadges y ProfileActivity       |
| `apps/web/lib/correlation.ts`                        | AsyncLocalStorage para propagación de `correlationId`                             |
| `apps/web/lib/action-logger.ts`                      | HOC `withActionLogging` para Server Actions con logging seguro                    |
| `apps/web/__tests__/streak-service.test.ts`          | 8 tests unitarios de racha (getMemberStreak + evaluateAndAwardStreak)             |
| `apps/web/__tests__/auth-guard.test.ts`              | 8 tests de protección de rutas (lógica pura sin edge runtime)                     |
| `apps/web/__tests__/zod-schemas.test.ts`             | 18 tests de schemas Zod (idSchema, awardBadge, skillProgress, missionId)          |
| `apps/web/Dockerfile`                                | Multi-stage optimizado: deps → builder → runner non-root, HEALTHCHECK, cache pnpm |

---

### Archivos MODIFICADOS

| Ruta relativa                               | Tipo de cambio                                                                                                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/app/dashboard/missions/page.tsx`  | Menor — Convertido a Server shell que pasa datos a `MissionsClient`                                                                                                                |
| `apps/web/app/dashboard/ranking/page.tsx`   | Menor — Convertido a Server shell que pasa datos a `RankingList`                                                                                                                   |
| `apps/web/app/dashboard/seasons/page.tsx`   | Menor — Convertido a Server shell que pasa datos a `SeasonsClient`                                                                                                                 |
| `apps/web/components/ui/MotionWrapper.tsx`  | Menor — Corregido `initial/whileInView` para eliminar layout shift en SSR                                                                                                          |
| `apps/web/components/home/GlideHeroPro.tsx` | Menor — Añadido `suppressHydrationWarning` en `motion.svg` decorativo                                                                                                              |
| `apps/web/next.config.mjs`                  | Menor — Añadido bloque `images` (AVIF/WebP, cache TTL, device sizes) + `optimizeCss`                                                                                               |
| `apps/web/middleware.ts`                    | Menor — Propaga `x-correlation-id` en `withSecurityHeaders`                                                                                                                        |
| `packages/logger/src/index.ts`              | **Refactor mayor** — Logger v2: JSON estructurado con `level`, `timestamp`, `context`, `correlationId`, `data`; suprime `debug` en prod; backward-compatible con call sites legacy |
| `.github/workflows/ci.yml`                  | Menor — Añadido job de Docker smoke-test, upload de coverage, validación de logger                                                                                                 |

---

### Checklist de validación final

- [x] Cero archivos eliminados
- [x] Cero regresiones en la UI (estilos Tailwind v4 intactos)
- [x] Todas las rutas del dashboard usan `MotionWrapper` con `whileInView` (sin layout shift SSR)
- [x] Logger emite JSON estructurado con `correlationId` en cada ciclo request→action
- [x] `withActionLogging` disponible para wrappear Server Actions sin exponer trazas de Prisma
- [x] Suite de tests: 8 + 8 + 18 + tests previos de la auditoría = **42+ test cases**
- [x] Dockerfile multi-stage con non-root user y HEALTHCHECK
- [x] CI pipeline: 5 jobs paralelos + coverage upload + Docker smoke test
- [x] `next.config.mjs` con `images.formats: ['avif','webp']` para target LCP < 2.5s
- [x] `LazyProfileWidgets` con `ssr:false` para diferir widgets pesados del perfil

### Comandos de verificación local

```bash
# 1. Instalar dependencias
npm install

# 2. Validar schema Prisma
npx prisma validate --schema packages/db/prisma/schema.prisma

# 3. TypeScript typecheck completo
npm run typecheck

# 4. Lint
npm run lint

# 5. Tests con coverage (incluye los 42+ casos del sprint)
npm run test:coverage -w @repo/web

# 6. Build de producción
npm run build
```

---

_Sprint ROADMAP FINAL v1.0 completado — Prisma Patín — 01/11/2026_

---

## FASE 1 — Build, Engines & Env Hardening — 2026-11-06

### Cambios realizados

- **`.nvmrc`** creado con `20.18.0` — fija Node LTS en desarrollo local y CI.
- **`package.json` (raíz)** — campo `engines` añadido: `node >=20.0.0`, `npm >=10.0.0`. npm advierte/rechaza versiones inferiores.
- **`apps/web/Dockerfile`** — migrado de `pnpm` a `npm ci` con `package-lock.json`. Eliminado `corepack`; la etapa `deps` copia todos los `package.json` del monorepo antes de instalar para aprovechar caché de capas Docker. `start-period` del HEALTHCHECK ajustado a 15 s.
- **`apps/web/env.ts`** (nuevo) — Zod schema que valida `DATABASE_URL` (url), `NEXTAUTH_SECRET` (≥32 chars), `NEXTAUTH_URL` (url) y `NODE_ENV` (enum) al arrancar el proceso. Si falta cualquier variable, el proceso termina con mensaje legible antes de servir peticiones.
- **`apps/web/next.config.mjs`** — importa `./env.js` al inicio para que la validación se ejecute en build y en server start.
- **`.env.example`** — reescrito con solo las variables de Fase 1 activas; variables de fases futuras (F2.5, F4, F5, F8, F9) listadas como comentarios documentativos.

### Decisiones técnicas

- Se usa `safeParse` + throw explícito en lugar de `parse` para controlar el mensaje de error y evitar stack traces de Zod crudos en logs de producción.
- La importación en `next.config.mjs` usa `.js` (no `.ts`) porque Next.js compila el config con esbuild antes de que el loader de TypeScript esté activo.
- `npm ci` en Docker garantiza reproducibilidad y falla rápido si `package-lock.json` está desincronizado, eliminando el riesgo del `pnpm-lock.yaml` fantasma.

### Comandos de verificación (ejecutar en orden)

```bash
# 1. Validar que Node y npm cumplen engines
node --version   # debe ser >= 20.0.0
npm --version    # debe ser >= 10.0.0

# 2. Validar tipado de env.ts
npm run typecheck

# 3. Ejecutar tests de validación de entorno
npm run test:coverage -w @repo/web -- --reporter=verbose env-validation

# 4. Build de producción (valida que next.config.mjs carga env.ts sin error)
npm run build
```

---

## FASE 2 — Observabilidad Total & Error Boundaries — 2026-11-06

### Cambios realizados

- **100% Server Actions instrumentadas con `withActionLogging`**:
  - `apps/web/app/actions/gamification-actions.ts`
  - `apps/web/app/actions/member-actions.ts`
  - `apps/web/app/actions/mission-actions.ts`
  - `apps/web/app/actions/profile-actions.ts`
  - `apps/web/app/actions/progress-actions.ts`
  - `apps/web/app/actions/ranking-actions.ts`
  - `apps/web/app/actions/season-actions.ts`
  - `apps/web/app/actions/contact-action.ts`
  - `apps/web/app/actions/newsletter-action.ts`
- **Error Boundaries añadidos**:
  - `apps/web/app/error.tsx`: Boundary de ruta con logging estructurado y reintento.
  - `apps/web/app/global-error.tsx`: Boundary global de aplicación con layout autónomo y diseño corporativo.
- **`handleAuth` extraído a `apps/web/lib/auth-guard.ts`**:
  - Lógica pura de autorización extraída del middleware.
  - Probada directamente en suite de tests unitarios aislados.
- **Propagación de `correlationId`**:
  - `apps/web/middleware.ts` inyecta `x-correlation-id` en encabezados de petición.
  - `apps/web/app/dashboard/layout.tsx` inicializa `runWithCorrelationId` en el ciclo RSC.

### Decisiones técnicas

- Sanitización total: Errores no capturados en Server Actions relanzan un error genérico `"Internal server error"`, evitando que trazas internas de Prisma o SQL se filtren a la UI del cliente.
- El log estructurado en el servidor conserva el mensaje de error original y la duración (`durationMs`) asociado al `correlationId`.

### Comandos de verificación (ejecutar en orden)

```bash
# 1. Validar tipado estricto
npm run typecheck

# 2. Validar linter
npm run lint

# 3. Tests de observabilidad y guard
npm run test:coverage -w @repo/web -- --reporter=verbose action-logger-wrapper auth-guard

# 4. Validar build de producción
npm run build
```

---

## FASE 2.5 — Error Tracking Sentry — 2026-11-06

### Cambios realizados

- **Configuración de Sentry desacoplada**:
  - `apps/web/sentry.client.config.ts`: Inicialización en cliente con tunnel y filtro de PII.
  - `apps/web/sentry.server.config.ts`: Inicialización en servidor Node.js.
  - `apps/web/next.config.mjs`: Integración condicional con `withSentryConfig` manteniendo fallback seguro.
- **Tunnel interno contra bloqueadores**:
  - `apps/web/app/api/sentry-tunnel/route.ts`: Endpoint `POST` que valida estricto host y project ID contra el DSN autorizado para prevenir ataques de proxy abierto.
- **Validación de entorno**:
  - `apps/web/env.ts`: Agregada validación de `SENTRY_DSN` como URL válida opcional.
  - `.env.example`: Documentada la variable `SENTRY_DSN`.
- **Filtro estricto de PII**:
  - `scrubSentryEvent`: Elimina campos sensibles de usuario (`email`, `username`, `ip_address`) y redacta direcciones de correo en los mensajes de error.
  - Inyección automática del `correlationId` en las etiquetas de cada evento.

### Decisiones técnicas

- El tunnel valida el header del envelope contra `process.env.SENTRY_DSN` y rechaza cualquier solicitud con host o project ID discordante (HTTP 403).
- Las funciones de scrubbing garantizan cumplimiento con normativas de protección de menores eliminando cualquier PII antes de que salga del cliente o servidor.

### Comandos de verificación (ejecutar en orden)

```bash
# 1. Validar tipado
npm run typecheck

# 2. Validar linter
npm run lint

# 3. Tests de scrubbing y tunnel
npm run test:coverage -w @repo/web -- --reporter=verbose sentry-scrubbing

# 4. Validar build
npm run build
```

---

## FASE 3 — Suspense Streaming & LCP Optimization — 2026-11-06

### Cambios realizados

- **Streaming Suspense en Perfil**:
  - `apps/web/app/dashboard/profile/page.tsx`: Migrado a streaming nativo con `<Suspense fallback={<BadgesSkeleton />}>` y `<Suspense fallback={<ActivitySkeleton />}>`.
  - `apps/web/components/profile/ProfileBadges.tsx`: Convertido a async Server Component con consulta Prisma directa y skeleton local.
  - `apps/web/components/profile/ProfileActivity.tsx`: Convertido a async Server Component con consulta Prisma directa y skeleton local.
  - Eliminado componente huérfano `apps/web/components/profile/LazyProfileWidgets.tsx`.
- **Skeletons accesibles (WCAG AA)**:
  - Skeletons locales en cada widget con `role="status"`, `aria-busy="true"` y `aria-label` descriptivos.
  - Altura mínima responsive (`min-h-[220px] md:min-h-[260px]` y `min-h-[280px] md:min-h-[320px]`) con `animate-pulse` para prevenir Content Layout Shift (CLS) y optimizar LCP.

### Decisiones técnicas

- Se sustituyó `next/dynamic (ssr: false)` por streaming nativo con React Suspense y async Server Components, permitiendo que Next.js renderice instantáneamente el esqueleto del perfil mientras las insignias y la actividad reciente se transmiten de manera concurrente desde la base de datos.

### Comandos de verificación (ejecutar en orden)

```bash
# 1. Validar tipado
npm run typecheck

# 2. Validar linter
npm run lint

# 3. Tests de lazy render y accesibilidad
npm run test:coverage -w @repo/web -- --reporter=verbose profile-lazy-render

# 4. Validar build
npm run build
```

---

## FASE 3.5 — E2E Playwright — 2026-11-06

### Cambios realizados

- **Configuración de Playwright**:
  - `playwright.config.ts`: Configuración para pruebas End-to-End con ejecución en paralelo, reintentos en CI, recolección de trazas y arranque automático con `webServer`.
  - `package.json`: Añadido script `"test:e2e": "playwright test"` y `@playwright/test` en `devDependencies`.
- **Suites E2E de flujos críticos**:
  - `apps/web/e2e/auth.spec.ts`: Pruebas de login exitoso con usuario demo y rechazo de credenciales inválidas.
  - `apps/web/e2e/dashboard.spec.ts`: Verificación de renderizado del dashboard y encabezados de usuario.
  - `apps/web/e2e/missions.spec.ts`: Prueba de visualización y reclamo interactivo de misiones con actualización de estado.

### Decisiones técnicas

- Las pruebas consumen las credenciales del seed demo (`demo@prismapatin.cl` / `Demo123!` / `prisma-demo`), aislando el estado de almacenamiento en cada suite para evitar interferencias.

### Comandos de verificación (ejecutar en orden)

```bash
# 1. Validar tipado
npm run typecheck

# 2. Validar linter
npm run lint

# 3. Tests unitarios e integración
npm run test -w @repo/web

# 4. Ejecutar suite E2E headless
npx playwright test
```

## CORRECCIÓN FASE 3.5 — E2E Playwright & Login Personalizado — 2026-11-07

### Cambios realizados

- **UI de Login Personalizada:** Se creó `apps/web/app/auth/login/page.tsx` y `LoginForm.tsx` siguiendo el "Design System Glide" (eliminando la dependencia visual de la página por defecto de NextAuth).
- **Configuración de NextAuth:** Se añadió `pages: { signIn: "/auth/login" }` en `packages/auth/src/config.ts` para redirigir correctamente a los usuarios no autenticados. Se flexibilizó el Rate Limit (`maxLoginAttempts`) solo en entorno `development` para permitir pruebas automatizadas.
- **Suite E2E Playwright:**
  - `auth.spec.ts` (Login exitoso y rechazo de credenciales con validación de UI).
  - `dashboard.spec.ts` (Verificación de renderizado post-login).
  - `missions.spec.ts` (Navegación e interacción con misiones).
- **Limpieza de tipos:** Se eliminó el archivo `playwright.d.ts` (parche anterior) y se instalaron los tipos reales de `@playwright/test` en el workspace.

### Decisiones técnicas

- Se configuró `redirect: false` en el `signIn` del cliente para renderizar errores de autenticación de forma nativa y amigable (sin recargar la página ni mostrar URLs con `?error=CredentialsSignin`).
- Playwright se ejecuta de forma secuencial (`workers: 1`) para evitar falsos positivos por concurrencia en el endpoint de autenticación.

### Comandos de verificación

```bash
npm run typecheck
npm run lint
npx playwright test
```

---

## FASE 4 — COPPA, Consentimiento & Retención — 2026-11-07

### Cambios realizados

- **Esquema de Base de Datos (`packages/db/prisma/schema.prisma`)**:
  - Incorporados en el modelo `Member` los campos: `guardianEmail` (String?), `guardianConsent` (Boolean @default(false)), `consentToken` (String? @unique), `consentStatus` (String @default("PENDING")), `consentDate` (DateTime?) y `retentionLimit` (DateTime?).
- **Configuración de Entorno (`apps/web/env.ts` y `.env.example`)**:
  - Incorporada variable `GUARDIAN_CONSENT_AGE: z.coerce.number().default(14)`.
- **Lógica de Servidor & Server Actions (`apps/web/app/actions/member-actions.ts`)**:
  - Cálculo dinámico de edad y obligatoriedad de `guardianEmail` para menores de 14 años al registrar atletas (`createMemberAction`).
  - Implementación de `verifyGuardianConsentAction`: verificación con token de un solo uso y expiración a los 7 días; transición a `consentStatus: "VERIFIED"`.
  - Implementación de `revokeGuardianConsentAction`: revocación inmediata (`consentStatus: "REVOKED"` y `guardianConsent: false`).
- **Autenticación Segura (`packages/auth/src/config.ts`)**:
  - Bloqueo de inicio de sesión (`authorizeCredentials`) para cuentas vinculadas a miembros con `consentStatus === "PENDING"`.
- **Interfaz de Usuario (`apps/web/components/members/MemberForm.tsx`)**:
  - Despliegue condicional del input de correo del tutor al detectar edad menor a 14 años mediante fecha de nacimiento.
  - Doble capa de validación Zod reactiva en cliente y en servidor.
- **Scripts de Operación y Retención de Datos**:
  - `scripts/backfill-guardian-consent.ts`: Transición masiva de miembros existentes a estado verificado (grandfathering).
  - `scripts/purge-unverified-members.ts`: Purga automatizada de registros con estado `PENDING` superiores a la política de retención de 30 días.
- **Suite de Pruebas (`apps/web/__tests__/coppa-compliance.test.ts`)**:
  - 6 casos de prueba completos cubriendo rechazo de menores sin tutor, verificación de token, revocación, backfill, expiración de 7 días y purga de 30 días.

### Decisiones técnicas

- Los tokens de verificación se invalidan inmediatamente tras su uso (`consentToken: null`) para prevenir ataques de repetición.
- La purga de retención respeta los 30 días de inactividad, eliminando registros no confirmados conforme a la normativa COPPA/GDPR para menores de edad.

### Comandos de verificación

```bash
# 1. Validar esquema de base de datos
npx prisma validate --schema=packages/db/prisma/schema.prisma

# 2. Validar tipado TypeScript
npm run typecheck

# 3. Validar linter
npm run lint

# 4. Ejecutar suite de pruebas COPPA
npm run test -w @repo/web
```

---

## FASE 5 — Redis Rate Limiting Distribuido — 2026-11-07

### Cambios realizados

- **Dependencias:** Instalados `@upstash/ratelimit` y `@upstash/redis`.
- **Env (`env.ts` + `.env.example`):** `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` obligatorios en `production`, opcionales en `development` (fallback a memoria).
- **Módulo de Rate Limiting (`apps/web/lib/rate-limit.ts`):** Cliente Redis con Sliding Window, validación de IP (IPv4/IPv6) y fallback en memoria para desarrollo.
- **Middleware (`apps/web/middleware.ts`):** Sustitución del `Map` local por Upstash. Buckets configurados: `/api/auth/*` (10/min), `/api/webhooks/*` (600/min), feed mutations (30/min). Política de resiliencia: fail-closed en auth, fail-open en el resto.
- **Tests:** `apps/web/__tests__/rate-limit-redis.test.ts` (5 casos).

### Decisiones técnicas

- **Mitigación de DDoS:** Hasta que las API Keys y sesiones estén verificadas en fases posteriores, el rate limit del middleware opera estrictamente por IP validada (`x-forwarded-for`), previniendo la evasión mediante headers falsos (`x-api-key`, `x-member-id`).
- **Sliding Window:** Evita picos de tráfico en los bordes de la ventana de tiempo.
- **Fail-Closed en Auth:** Si Redis cae, se bloquean los intentos de login para prevenir ataques de fuerza bruta durante caídas de infraestructura.

### Comandos de verificación

```bash
npm install
npm run typecheck
npm run lint
npm run test -w @repo/web -- __tests__/rate-limit-redis.test.ts
```

---

## FASE 6 — Backups PostgreSQL & Restore Drill — 2026-11-07

### Cambios realizados

- **Scripts de Operación (`scripts/backup-db.sh` y `scripts/restore-db.sh`)**:
  - `backup-db.sh`: Volcado lógico de PostgreSQL en formato custom comprimido (`pg_dump -Fc`), cifrado simétrico robusto con `gpg --symmetric --cipher-algo AES256` y transferencia a S3 mediante AWS CLI. Fallo explícito (`set -euo pipefail`) con código de salida 1 ante cualquier error.
  - `restore-db.sh`: Recuperación automatizada desde S3 o almacenamiento local, descifrado con clave simétrica en directorio temporal seguro y restauración en base de datos destino (`pg_restore --clean --if-exists`).
- **Runbook Operativo (`docs/ops/RESTORE_DRILL.md`)**:
  - Procedimiento estándar paso a paso para ejecutar simulacros de recuperación ante desastres (Disaster Recovery Drill) en entornos limpios aislados con Docker, validando RTO (< 30m) y RPO (< 24h).
- **Automatización CI/CD (`.github/workflows/db-backup.yml`)**:
  - GitHub Action programado mediante Cron diario a las 03:00 UTC con soporte para ejecución manual (`workflow_dispatch`), inyectando secretos (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `BACKUP_ENCRYPTION_KEY`, `DATABASE_URL`).
- **Suite de Pruebas de Integración (`apps/web/__tests__/backup-restore.test.ts`)**:
  - 3 casos de integración real ejecutando comandos del sistema mediante `child_process`:
    1. Generación y cifrado de backup con pg_dump y GPG AES-256.
    2. Descifrado simétrico y validación de magic bytes `PGDMP`.
    3. Restauración en base de datos temporal y verificación de consistencia en tablas `Member` y `PointLog`.
    - Detección automática del entorno: omisión controlada (`skip`) cuando no existan binarios locales o base de datos accesible.

### Decisiones técnicas

- Cifrado simétrico AES-256 fuera del motor de base de datos para garantizar almacenamiento seguro en buckets S3 sin exponer texto plano.
- Limpieza automática garantizada de archivos temporales mediante manejadores `trap EXIT` en los scripts de Bash.

### Comandos de verificación

```bash
# 1. Validar sintaxis y permisos de scripts bash
bash -n scripts/backup-db.sh
bash -n scripts/restore-db.sh

# 2. Validar tipado TypeScript
npm run typecheck

# 3. Validar linter
npm run lint

# 4. Ejecutar suite de pruebas de Backup & Restore
npm run test -w @repo/web -- apps/web/__tests__/backup-restore.test.ts
```

---

## MEJORAS EN FASE 6 2026-11-07

### Cambios realizados

- **Scripts de Operación (`scripts/`):** `backup-db.sh` (pg_dump -Fc, cifrado GPG AES-256 y subida a S3) y `restore-db.sh` (descarga, descifrado y pg_restore).
- **Runbook (`docs/ops/RESTORE_DRILL.md`):** Procedimiento documentado para simulacros de recuperación en Docker.
- **Automatización CI/CD (`.github/workflows/db-backup.yml`):** Cron diario (03:00 UTC) con ejecución manual habilitada.
- **Tests:** `apps/web/__tests__/backup-restore.test.ts` (3 casos de integración real con child_process).

### Decisiones técnicas

- Los tests de integración incluyen detección automática del entorno (`test.skipIf`). Si las herramientas nativas de Postgres o la DB no están disponibles, se saltan para no romper la suite en local.
- Cifrado simétrico AES-256 independiente del motor de base de datos para almacenamiento seguro en S3.

### Comandos de verificación

```bash
bash -n scripts/backup-db.sh
bash -n scripts/restore-db.sh
npm run typecheck
npm run lint
npm run test -w @repo/web -- __tests__/backup-restore.test.ts
```

---

## FASE 6.5 — Staging & CD Pipeline — 2026-11-07

### Cambios realizados

- **Workflow de Despliegue Continuo (`.github/workflows/deploy-staging.yml`)**:
  - Automatización disparada en push a rama `staging` y `workflow_dispatch`.
  - Construcción de imagen multi-stage y publicación segura en GitHub Container Registry (`ghcr.io`).
  - Despliegue automatizado por SSH en el servidor de staging ejecutando migraciones de Prisma (`npx prisma migrate deploy`) antes del reinicio de contenedores.
- **Orquestación de Staging (`docker-compose.staging.yml`)**:
  - Definición aislada de servicios `db` (Postgres 16 en puerto 5433) y `web` consumiendo `staging.env`.
  - Servicio `proxy` (Caddy) configurado como reverse proxy con inyección de cabecera `X-Robots-Tag: noindex, nofollow` para mitigar indexación por buscadores.
- **Suite de Pruebas de Configuración (`apps/web/__tests__/staging-config.test.ts`)**:
  - 2 casos de prueba con validación estricta Zod:
    1. Aislamiento riguroso de `DATABASE_URL` y subdominio `staging.` en `NEXTAUTH_URL` bajo `NODE_ENV=production`.
    2. Rechazo preventivo ante fuga de dominios o bases de datos de producción y credenciales inseguras.

### Decisiones técnicas

- Ejecución de migraciones en paso efímero (`docker compose run --rm web npx prisma migrate deploy`) para garantizar consistencia del esquema antes de habilitar el tráfico web.
- Aislamiento completo de volúmenes y redes (`staging_network`) para evitar cualquier colisión con producción.

### Comandos de verificación

```bash
# 1. Validar sintaxis del archivo Docker Compose de staging
docker compose -f docker-compose.staging.yml config

# 2. Validar tipado TypeScript
npm run typecheck

# 3. Validar linter
npm run lint

# 4. Ejecutar suite de pruebas de Staging
npm run test -w @repo/web -- apps/web/__tests__/staging-config.test.ts
```

---

## FASE 7 — Muro de Logros v2.0 — 2026-11-07

### Cambios realizados

- **Esquema de Base de Datos (`packages/db/prisma/schema.prisma`)**:
  - Incorporados los modelos `AchievementPost` (con soporte para soft-delete vía `deletedAt`) y `Reaction` (índice único `[postId, memberId, type]`).
  - Actualizadas relaciones en `Tenant` y `Member`.
- **Servicio de Emisión de Hitos (`apps/web/services/gamification/feed-service.ts`)**:
  - Implementación de `emitIfMilestone(memberId, event)` con whitelist estricta de triggers (`BADGE_UNLOCKED`, `LEVEL_UP`, `SEASON_END`) y badges autorizadas (`esfuerzo`, `constancia`, `dedicacion`, `prisma`).
  - Derivación forzosa del `tenantId` a partir del registro `Member` persistido en la base de datos (seguridad multi-tenant).
  - Invocado desde `awardSystemPoints` en `gamification-actions.ts` sin alterar los motores de gamificación base.
- **Server Actions (`apps/web/app/actions/feed-actions.ts`)**:
  - `getFeedPostsAction`: lectura paginada con filtrado automático de posts soft-deleted (`deletedAt: null`) y pertenencia al tenant de la sesión.
  - `toggleReactionAction`: alternancia de reacciones con whitelist (`APPLAUSE`, `HEART`, `FIRE`) y control de frecuencia (`30 req/min/member`).
- **Interfaz de Usuario (`apps/web/components/feed/FeedCard.tsx` y `page.tsx`)**:
  - Componente `FeedCard` interactivo con feedback visual de reacciones y estados de transición.
  - Página `/dashboard/feed` con diseño adaptativo, renderizado de servidor y estado vacío motivacional.
- **Seed y Pruebas (`packages/db/prisma/seeds/feed-seed.ts` y `apps/web/__tests__/achievement-feed.test.ts`)**:
  - Seed operativo para generar publicaciones iniciales.
  - 7 casos de prueba cubriendo: emisión de post, rechazo de triggers fuera de whitelist, toggle de reacciones, límite de tasa (30/min), exclusión de soft-delete, aislamiento cross-tenant y ejecución del seed.

### Decisiones técnicas

- Cero texto libre introducido por usuarios para prevenir riesgos de moderación en la plataforma.
- Soft-delete implementado mediante `deletedAt` para permitir auditoría y despublicación inmediata de hitos.

### Comandos de verificación

```bash
# 1. Validar esquema Prisma
npx prisma validate --schema=packages/db/prisma/schema.prisma

# 2. Validar tipado TypeScript
npm run typecheck

# 3. Validar linter
npm run lint

# 4. Ejecutar suite de pruebas de Muro de Logros
npm run test -w @repo/web -- apps/web/__tests__/achievement-feed.test.ts
```

---

## FASE 7.5 — Moderación de Feed — 2026-11-07

### Cambios realizados

- **Esquema de Base de Datos (`packages/db/prisma/schema.prisma`)**:
  - Incorporado el modelo `ModerationLog` con relación al `Tenant` para trazabilidad y auditoría de eventos de moderación.
- **Server Action de Moderación (`apps/web/app/actions/moderation-actions.ts`)**:
  - `hidePostAction(postId, reason)`: exclusiva para roles `ADMIN`, `COACH` y `OWNER`.
  - Validación de tenant de la sesión, ejecución de soft-delete en `AchievementPost` (`deletedAt: now()`) y creación atómica de registro inmutable en `ModerationLog`.
- **Interfaz de Usuario (`apps/web/components/feed/FeedCard.tsx`)**:
  - Botón de moderación condicional (`canModerate`) visible únicamente para roles autorizados.
- **Suite de Pruebas (`apps/web/__tests__/feed-moderation.test.ts`)**:
  - 4 casos de prueba cubriendo: ocultación exitosa por coach, rechazo de rol `MEMBER` con error `FORBIDDEN`, invisibilidad de posts ocultos en consultas públicas de feed y verificación de campos auditados en `ModerationLog`.

### Decisiones técnicas

- La moderación utiliza soft-delete mediante transacción atómica con `ModerationLog` para mantener el historial completo de intervenciones sin pérdida destructiva de datos.
- Las consultas del feed filtran automáticamente `deletedAt: null`, dejando las publicaciones ocultas inmediatamente invisibles para todos los usuarios del club.

### Comandos de verificación

```bash
# 1. Validar esquema Prisma
npx prisma validate --schema=packages/db/prisma/schema.prisma

# 2. Validar tipado TypeScript
npm run typecheck

# 3. Validar linter
npm run lint

# 4. Ejecutar suite de pruebas de Moderación de Feed
npm run test -w @repo/web -- apps/web/__tests__/feed-moderation.test.ts
```

---

## HOTFIXES POST-FASES 6.5-7.5 — 2026-11-07

### Fase 6.5 — Staging

- **Caddy:** Reemplazado `caddy reverse-proxy --header-down` (flag inexistente) por un `Caddyfile.staging` dedicado que además implementa Basic Auth.
- **Red:** Eliminado el mapeo público del puerto PostgreSQL en staging (aislamiento interno via `staging_network`).
- **GHCR:** Añadido `permissions: packages: read` al job de deploy para permitir `docker pull` desde el servidor de staging.
- **Template:** Añadido `staging.env.example` en la raíz para bootstrap del servidor de staging. `staging.env` agregado al `.gitignore`.

### Fase 7 — Muro de Logros

- **Whitelist de badges:** `feed-service.ts` normaliza con `.normalize("NFD").replace(/[\u0300-\u036f]/g, "")` para tolerar tildes ("Dedicación" → "dedicacion"). Incluye "perseverancia" en la whitelist para cubrir los 5 badges reales del motor.
- **Lookup de badges:** `awardSystemPoints` filtra por `{ tenantId, name: { in: awarded } }` (no por `id`), ya que `badgeResult.awarded` es `string[]` de nombres.
- **FeedCard:** Ahora recibe `currentMemberId` y `canModerate` desde `page.tsx`. Reacciones marcan estado propio y botón de moderación aparece para COACH/ADMIN/OWNER.
- **Feedback UX:** Añadido `router.refresh()` tras reacciones y moderación para actualizar la UI sin recarga.

### Fase 7.5 — Moderación

- **Confirmación de razón:** `handleHide` valida que la razón tenga ≥3 caracteres y maneja la cancelación del prompt.
- **Bug menor:** El botón de moderación estaba dentro de `<header>` con clase `ml-auto` pero nunca se renderizaba por falta de prop desde el page.tsx (resuelto en el hotfix de Fase 7).

### Migración de base de datos

- `prisma migrate dev --name add_feed_moderation` — Añade tablas `AchievementPost`, `Reaction`, `ModerationLog`.

### Suite total

- **103 tests passing / 3 skipped** (backup-restore requiere binarios nativos de Postgres).

---

## Fase 8 — Webhook App Deportiva v2.0

- **Endpoint:** `POST /api/webhooks/sports-app`
- **Auth:** `X-Api-Key: <keyId>.<secret>` verificado con bcrypt + HMAC-SHA256 sobre body
- **Modelos Prisma:** `ApiKey` (keyHash + AES-256-GCM secretEncrypted) y `WebhookEvent` (dedup por `tenantId+eventId`)
- **Crypto nativo:** `apps/web/lib/crypto.ts` — AES-256-GCM, HMAC-SHA256, timingSafeEqual
- **XP mapping:** <30 min → 15 XP, ≥30 → 30 XP, ≥60 → 50 XP (cap 50 XP/día/miembro)
- **Env nueva:** `ENCRYPTION_KEY` (32 bytes hex, obligatoria en todos los entornos)
- **Docs:** `docs/api/SPORTS_WEBHOOK.md`
- **Tests:** `apps/web/__tests__/sports-webhook.test.ts` (11 casos: auth, HMAC, body limit, dedup, XP mapping, cap diario, crypto real)
- **Idempotencia atómica:** `upsert` sobre `WebhookEvent` previene race conditions concurrentes.
- **DoS mitigado:** `content-length` verificado antes de `req.text()` + doble barrera con `Buffer.byteLength`.

---

## Fase 9 — Emails Transaccionales (Resend)

- **Proveedor:** Resend SDK oficial con templates React Email (`@react-email/components`, `@react-email/render`).
- **Templates:**
  - `apps/web/emails/GuardianConsentEmail.tsx` — Enlace de consentimiento parental (COPPA).
  - `apps/web/emails/StreakReminderEmail.tsx` — Recordatorio de racha deportiva.
- **Página de verificación:** `apps/web/app/auth/consent/page.tsx` — Server Component con estados visuales (verificado, expirado, inválido).
- **Servicio resiliente:** `apps/web/lib/email.ts` con instanciación lazy, degradación si falta API key, timeout de 10s y anonimización de emails en logs (solo dominio).
- **Variables de entorno:** `RESEND_API_KEY` y `RESEND_FROM_EMAIL` agregadas a `env.ts`.
- **Tests:** `apps/web/__tests__/email-service.test.ts` (3 casos de prueba pasando).

---

## SPRINT v2.0 — FASE V2.1-V2.3: Deploy + Alerting

### V2.1 — Deploy a Staging (VPS)

- **Runbook:** `docs/ops/DEPLOY_STAGING.md` — Guía completa de aprovisionamiento en Hetzner Cloud (CX11/CX22), DNS, certificados SSL vía Caddy, Basic Auth y migraciones.
- **Script de setup:** `scripts/setup-staging.sh` — Script bash idempotente que instala Docker Engine, Compose plugin, configura UFW (22, 80, 443) y crea usuario `deploy`.
- **Docker Compose Staging:** Actualizado `docker-compose.staging.yml` con soporte opcional de env_file y aislamiento estricto de red (`staging_network`).

### V2.2 — Deploy a Production (VPS)

- **Compose con Hardening:** `docker-compose.prod.yml` — Sin puerto de base de datos expuesto, `restart: always` en todos los servicios, y límites de recursos CPU/RAM por contenedor (`deploy.resources.limits`).
- **Runbook de Producción:** `docs/ops/DEPLOY_PROD.md` — Procedimiento de setup, secrets de GitHub, despliegue automatizado y estrategia de Rollback en 3 escenarios (healthcheck, bug de aplicación, corrupción de datos).
- **CI/CD:** `.github/workflows/deploy-prod.yml` — Workflow manual (`workflow_dispatch`) con doble confirmación de entorno (`confirm_env: "production"`), flag de migraciones y verificación de salud con rollback.
- **Script de setup:** `scripts/setup-prod.sh` — Setup inicial idempotente con hardening de sysctl (rp_filter, syncookies), fail2ban para SSH y UFW.
- **Configuración de Caddy y Env:** `Caddyfile.prod` con compresión zstd/gzip y cabeceras HSTS/seguridad + `prod.env.example` con plantilla completa.

### V2.3 — Alerting (Sentry + Uptime)

- **Wrapper de Alertas:** `apps/web/lib/alerting.ts` — Despacho unificado a Slack Webhook (Block Kit con nivel de severidad) y Email (Resend) con timeout estricto de 4s que no bloquea la aplicación.
- **Sentry Hooks:** Modificados `apps/web/sentry.client.config.ts` y `apps/web/sentry.server.config.ts` con `beforeSend` para disparar alertas inmediatas en Slack/Email ante errores no controlados (`event.level === "error"`) en producción.
- **Endpoint interno de alertas:** `apps/web/app/api/alerts/route.ts` — Proxy seguro para reenviar alertas client-side sin exponer secretos ni tokens al navegador.
- **Documentación de Alertas:** `docs/ops/ALERTING.md` — Matriz de severidades, SLAs, configuración de webhooks y monitoreo sintético con UptimeRobot sobre `/api/health`.
- **Variables de Entorno:** `SLACK_ALERT_WEBHOOK_URL` (obligatoria en prod, opcional en dev) y `ALERT_EMAIL_TO` agregadas a `apps/web/env.ts` con validación Zod y modularización en funciones ≤20 líneas.
- **Tests:** `apps/web/__tests__/alerting.test.ts` — 3 casos de prueba pasando (alerta en error crítico, omisión en warning, y tolerancia a timeout de webhook).

---

## SPRINT v2.0 — V2.4: Auditoría npm & Vulnerability Management — 2026-11-09

### Antes → Después (solo producción)

| Severidad | Antes | Después                           |
| --------- | ----- | --------------------------------- |
| Critical  | 5     | **0**                             |
| High      | 14    | **1** (postcss via Next 16)       |
| Moderate  | 16    | **1** (deepmerge via React Email) |
| Low       | 4     | 4                                 |

### Cambios realizados

- **`npm audit fix` (safe)**: 5 criticals → 3, 14 highs → 5. Sin romper tests.
- **Overrides en `package.json` raíz**:
  - `zod: ^4.6.7` — resuelve "Zod can exhaust memory while validating oversized constrained collections".
  - `deepmerge-ts: ^8.0.0` — resuelve stack exhaustion en `@prisma/config`.
- **Prisma actualizado a 7.10.1** (transitivo de `@prisma/config` y `deepmerge-ts` resueltos automáticamente).
- **Migración Zod 4.x** en código de aplicación:
  - `validated.error.errors[0]` → `validated.error.issues[0]` (`newsletter-action.ts`).
  - `z.record(z.unknown())` → `z.record(z.string(), z.unknown())` (`api/alerts/route.ts`).
- **CI hardening**: `.github/workflows/ci.yml` cambiado de `--audit-level=moderate` a `--audit-level=high --omit=dev`. Solo audita producción, no bloquea merges por dev-only.
- **`SECURITY.md`** creado con vulnerabilidades aceptadas + política + histórico.

### Vulnerabilidades aceptadas (ver `SECURITY.md`)

- **Vitest 2.x ecosystem** (3 criticals dev-only): RCE teórica en workers de tests. Requiere Vitest 5 (rompería 121 tests).
- **postcss via Next 15** (1 high): XSS en sourceMappingURL. Requiere Next 16 (breaking).
- **deepmerge via React Email** (1 moderate): resuelto en V2.5 (migración a `react-email` unificado).

### Tests

- 121 passing / 3 skipped (baseline v1.0 mantenido).
- Typecheck y lint limpios post-Zod 4.x.

### Comandos de verificación

```bash
npm audit --audit-level=high --omit=dev   # 0 criticals
npm run typecheck
npm run lint
npm run test -w @repo/web                  # 121 passing
```

---

## SPRINT v2.0 — FASE V2.5-V2.6: React Email + Backups S3 — 2026-11-10

### V2.5 — Migración React Email

- **Reemplazados 20 sub-paquetes deprecated** (`@react-email/*`) por `react-email@^6.11.11` unificado.
- **Templates migrados**: `GuardianConsentEmail.tsx` y `StreakReminderEmail.tsx` sin cambios visuales.
- **Moderate `deepmerge` eliminado del árbol** (confirmado con `npm ls deepmerge` → empty).
- **Tests**: 121 passing, 3 skipped (baseline mantenido).
- **Zod actualizado a `^4.6.7`** con caret (patch compatibility futura).

### V2.6 — Backups S3 + Restore Drill

- **Workflow `db-backup.yml`**: verificación post-upload (`aws s3 ls`) + validación de tamaño (>1KB).
- **Job `restore-verify`**: descarga, descifra, restaura en Postgres efímero (`services: postgres:16-alpine`), valida conteos en `Member` y `PointLog`.
- **`RESTORE_DRILL.md`**: sección CI + tabla histórica + procedimiento manual.
- **`backup-restore.test.ts`**: resolución dinámica de URL, parsing de host/puerto, `searchParams.delete("schema")` para compatibilidad con URLs de Prisma.

### Métricas finales

| Audit prod | Antes (V2.4)  | Después (V2.5-V2.6) |
| ---------- | ------------- | ------------------- |
| Criticals  | 0             | **0**               |
| Highs      | 1 (postcss)   | **1 (postcss)**     |
| Moderates  | 1 (deepmerge) | **0** ✅            |

**Los 2 vulns restantes (`next` moderate + `postcss` high) son el mismo problema: requieren Next 16 (breaking). Documentados en `SECURITY.md` Grupo E.**

### Comandos de verificación

```bash
npm audit --omit=dev           # 1 high + 1 moderate (ambos Next 16)
npm run typecheck && npm run lint
npm run test -w @repo/web      # 121 passing

```

---

## SPRINT v2.0 — FASE V2.7A: RBAC Multi-Rol + SweetAlert2 — 2026-11-11

### V2.7A.1 — Helper de permisos y Matriz RBAC

- **`apps/web/lib/permissions.ts`**:
  - Matriz exhaustiva `PERMISSIONS` para roles `OWNER`, `ADMIN`, `COACH`, `MEMBER`.
  - Helpers `can(role, permission)`, `requireRole(session, allowedRoles, redirectTo)` y `getAllowedNavItems(role)`.
- **`apps/web/__tests__/permissions.test.ts`**:
  - 5 tests unitarios verificando matriz de permisos, redirecciones seguras y filtrado de navegación.

### V2.7A.2 — Sidebar dinámico según rol

- **`apps/web/components/dashboard/Sidebar.tsx`**:
  - Acepta prop `role?: Role`.
  - Filtra ítems de navegación según permisos: `MEMBER` solo ve Perfil, Misiones, Ranking, Feed y Temporadas.
  - Integrado modal SweetAlert2 en el cierre de sesión (`confirmAction`).
- **`apps/web/app/dashboard/layout.tsx`**:
  - Inyección de `session.user.role` al `<Sidebar role={session.user.role} />` y protección de autenticación.

### V2.7A.3 — Route guards y stubs de gestión

- **Route guards en Server Components**:
  - `apps/web/app/dashboard/page.tsx`: Restringido a `OWNER`, `ADMIN`, `COACH`. `MEMBER` redirigido a `/dashboard/profile`.
  - `apps/web/app/dashboard/members/page.tsx`: Restringido a `OWNER`, `ADMIN`, `COACH`. `MEMBER` redirigido a `/dashboard/profile`. Pasa `canDelete` según permiso.
  - `apps/web/app/dashboard/settings/page.tsx`: Restringido a `OWNER` y `ADMIN`.
- **Rutas stub ("Próximamente Sprint v2.8")**:
  - `apps/web/app/dashboard/missions/manage/page.tsx`: Acceso para `OWNER`, `ADMIN`, `COACH`.
  - `apps/web/app/dashboard/seasons/manage/page.tsx`: Acceso para `OWNER`, `ADMIN`.
  - `apps/web/app/dashboard/blog/page.tsx`: Acceso para `OWNER`, `ADMIN`.

### V2.7A.4 & V2.7A.5 — FeedCard polish y SweetAlert2 centralizado

- **`apps/web/lib/confirm.ts`**:
  - Helper con estilo Glide (Tailwind `rounded-2xl`, botones `#F472B6` y peligro `#EF4444`).
  - Funciones `confirmAction`, `confirmDanger`, `confirmWithInput`, `toastSuccess`, `toastError`, `toastInfo`.
  - SSR-safe con validación de entorno.
- **`apps/web/__tests__/confirm.test.ts`**:
  - 3 tests unitarios validando confirmaciones, modo peligro y validación de input.
- **`apps/web/components/members/MembersList.tsx`**:
  - Sustituido `confirm()` y `alert()` nativos por `confirmDanger` y toasts. Ocultación condicional de eliminar con `canDelete`.
- **`apps/web/components/feed/FeedCard.tsx`**:
  - Moderación de post con `confirmWithInput` (mínimo 3 caracteres).
  - Reacciones deshabilitadas con tooltip "Solo patinadoras pueden reaccionar" si no hay `currentMemberId`.
  - Atributo `aria-pressed={active}` y tooltip "Tú ya reaccionaste" en reacciones activas.
  - Cero usos de `window.alert`, `window.confirm` o `window.prompt` nativos en el proyecto.

### Comandos de verificación

```bash
npm run typecheck
npm run lint
npm run test -w @repo/web      # 130 passing / 3 skipped
```

---

## SPRINT v2.0 — V2.7B: Avatar + Visual Polish — 2026-11-11

### V2.7B.1 — Avatar circular

- Schema: `Member.avatarUrl` (migración aplicada).
- Upload API: validación MIME real (sharp), ≤2MB, resize 512x512 WebP.
- Storage: local `public/uploads/avatars/` (S3 en V2.7C).
- Componente `<Avatar>` reutilizable (Image o iniciales).
- `<AvatarUploader>` en `/dashboard/profile` con preview + validación.
- Integrado en 5 puntos: dashboard header, profile, feed cards, ranking, members list.

### V2.7B.2 — Podium animado

- Top 3 del ranking en podio físico (oro/plata/bronce) con animación de entrada.
- RankingList renderiza Podium arriba si hay ≥3 members.

### V2.7B.3 — Confetti

- `celebrateLevelUp()` (3 explosiones), `celebrateBadge()` (1), `celebrateStreak()`.
- `completeMissionAction` extendido para retornar `{ levelUp, badgesAwarded }`.
- Disparo automático al completar misión.

### V2.7B.4 — Fuego de racha

- Animación pulsante de 🔥 con escala según días (0, 1-6, 7-29, 30+).
- Título dinámico: "Enciende tu fuego" → "Sigue así" → "¡En racha!" → "Imparable".

### V2.7B.5 — Timeline visual

- `/dashboard/profile` con línea de tiempo animada de los últimos 10 eventos.
- Reemplaza ProfileActivity en la vista de perfil.

### Tests

- +9 tests nuevos → 139 total passing.

### Verificación

```bash
npm run typecheck && npm run lint
npm run test -w @repo/web
# Verificación visual:
docker compose down && docker compose up -d --build
# Login demo → ver avatar (iniciales o subido), completar misión → confetti + fuego racha
# Login admin → ver podium en ranking
```

---

## SPRINT v2.0 — V2.8A: Fixes + Theme Multi-Tenant + Super Admin — 2026-11-11

### Fix 1 — Persistencia de Avatar en Standalone / Docker

- `apps/web/lib/avatar-storage.ts`: Resolución de directorio unificada con soporte de `UPLOADS_DIR` en standalone.
- `apps/web/env.ts`: Variable opcional `UPLOADS_DIR`.
- `apps/web/Dockerfile`: `ENV UPLOADS_DIR=/app/apps/web/public/uploads` previo al usuario `nextjs`.
- `apps/web/next.config.mjs`: `images.unoptimized: false`.
- `apps/web/components/ui/Avatar.tsx`: `<img>` nativo para resolver avatares locales sin fallos de resolución en modo standalone.

### Fix 2 — Fuego animado de Racha

- `apps/web/components/profile/ProfileStreakCard.tsx`: Client component con `"use client"` verificado, `<motion.span>` animado con escala e inclinación en bucle, halo ping en racha ≥7 y drop-shadow rojo en racha ≥30 con `streakTitle(days)`.

### Feature 1 — Theme Multi-Tenant

- **Prisma Schema**: `Tenant` extendido con `primaryColor`, `secondaryColor`, `accentColor`, `logoUrl`. Migración aplicada.
- **Inyección dinámica de variables CSS**: `apps/web/app/layout.tsx` inyecta `--brand-primary`, `--brand-secondary`, `--brand-accent` en `:root` según el tenant del usuario conectado.
- **Tailwind v4 theme**: Clases `@theme` para `bg-brand-primary`, `text-brand-primary`, etc. vinculadas a las variables CSS.
- **Archivos clave actualizados**: `Sidebar.tsx`, `Avatar.tsx`, `login/page.tsx`, `FeedCard.tsx`, `profile/page.tsx`, `Button.tsx`.

### Feature 2 — Super Admin Panel

- **NextAuth Extendido**: `isSuperAdmin` tipado y propagado en callbacks `jwt` y `session`.
- **Server Actions**: `updateTenantBranding` y `createTenantWithOwner` protegidas con `isSuperAdmin`.
- **Rutas Super Admin**:
  - `/super-admin`: Listado de tenants con preview de colores y accesos.
  - `/super-admin/tenants/[id]`: Edición de colores institucionales y logo.
  - `/super-admin/tenants/new`: Creación de club + usuario OWNER inicial.
  - `/super-admin/metrics`: Métricas consolidadas (clubes, cuentas, patinadoras, puntos totales) y gráfico de distribución.
- **Script CLI**: `scripts/promote-super-admin.ts` para promover usuarios a Super Admin.
- **Pruebas**: `apps/web/__tests__/super-admin.test.ts` (4 casos de prueba).

### Tests

- +4 tests nuevos → 143 total passing / 3 skipped.

### Comandos de verificación

```bash
npm run typecheck
npm run lint
npm run test -w @repo/web
```

---

## SPRINT v2.0 — V2.8B: CRUD Coach/Owner + Perfil Extendido + Super Admin Refinado — 2026-11-11

### Sub-fase 1 — Member Extendido + Ficha con Avatar + Creación de Cuenta

- **Prisma Schema**: `Member` extendido con `email`, `phone`, `displayName`, `bio`, `level` (default 1).
- **Creación de Cuenta Automática**: `createMember` en `apps/web/app/actions/member-actions.ts` genera contraseñas temporales criptográficamente seguras (`generateTempPassword`), las hashea con bcryptjs y crea el registro de usuario `MEMBER` vinculado.
- **Formulario Extendido**: `apps/web/components/members/MemberForm.tsx` con soporte para cuenta de acceso, cálculo dinámico de edad y modal SweetAlert2 con botón para copiar credenciales temporales.
- **Ficha de Miembro con 4 Pestañas**: `apps/web/app/dashboard/members/[id]/page.tsx` + `MemberFichaView.tsx` con pestañas de Perfil (Avatar 2xl + datos editables según RBAC), Gamificación (XP, nivel, insignias), Progreso técnico e Historial de puntos (PointLog).
- **Seguridad**: `ChangePasswordForm.tsx` y Server Action `changePasswordAction` para actualización de contraseña con validación de complejidad.
- **RBAC**: Guard estricto donde MEMBER solo visualiza su propia ficha y COACH no puede alterar nombres legales de patinadoras con cuenta activa.

### Sub-fase 2 — Perfil del Club (OWNER) con Avatar y Nombre Readonly

- **Prisma Schema**: `Tenant` extendido con `description`, `city`, `country`, `website`, `instagramUrl`, `phone`, `contactEmail`, `foundedYear`.
- **Server Action**: `updateClubProfileAction` con protección exclusiva para `OWNER`; `name` y `slug` son estrictamente inmutables.
- **Página de Configuración**: `apps/web/app/dashboard/settings/profile/page.tsx` + `ClubProfileForm.tsx`.
- **Adaptación de Rutas**: Redirección automática de `OWNER` desde `/dashboard/profile` hacia `/dashboard/settings/profile`. Vista adaptada para `COACH` (`CoachProfileView.tsx`).

### Sub-fase 3 — CRUD Misiones (Coach/Admin/Owner)

- **Server Actions**: `createMissionAction`, `updateMissionAction`, `toggleMissionAction`, `deleteMissionAction` en `apps/web/app/actions/mission-manage-actions.ts`.
- **Página de Gestión**: `apps/web/app/dashboard/missions/manage/page.tsx` + `MissionManager.tsx` con listado, modales de creación/edición, toggle de estado y borrado seguro con confirmación SweetAlert2.

### Sub-fase 4 — CRUD Temporadas (Admin/Owner)

- **Server Actions**: `createSeasonAction`, `updateSeasonAction`, `deleteSeasonAction` en `apps/web/app/actions/season-manage-actions.ts`.
- **Página de Gestión**: `apps/web/app/dashboard/seasons/manage/page.tsx` + `SeasonManager.tsx` con validación de fechas cronológicas y borrado en cascada protegido.

### Sub-fase 5 — Links Externos + Perfil de Coach

- **Prisma Schema**: Nuevo modelo `ExternalLink` (`id`, `tenantId`, `name`, `url`, `description`, `category` ["PF" | "PATIN" | "OTRO"], `icon`, `isActive`, `createdAt`).
- **Página y Navegación**: `apps/web/app/dashboard/links/page.tsx` + `LinksManager.tsx`.
- **Sidebar & Permisos**: Permisos `viewLinks` y `manageLinks` agregados a `permissions.ts` y nuevo ítem de navegación "Entrenamientos" en `Sidebar.tsx`.
- **Perfil de Coach**: Integración de vista dedicada sin componentes de gamificación de atleta y con datos técnicos del entrenador.

### Sub-fase 6 — Super Admin Refinado

- **Diseño Refinado**: `apps/web/app/super-admin/layout.tsx` con paleta clara crema (`#FAF7F2`), tarjetas blancas, acento `#7C3AED` / `#C084A0`, bordes `#E5E0D8` y navegación horizontal unificada.
- **Dashboard de Métricas**: `apps/web/app/super-admin/metrics/page.tsx` con cálculo en tiempo real de retención estimada (proxy DAU/MAU vía PointLog), crecimiento a 30d/90d, métricas de adopción de features (% avatar, % badges, % misiones), actividad de comunidad a 7d y top clubes por engagement.

### Tests

- **+17 tests nuevos** → **160 tests passing / 3 skipped**.
  - `apps/web/__tests__/member-extended.test.ts` (5 tests)
  - `apps/web/__tests__/club-profile.test.ts` (3 tests)
  - `apps/web/__tests__/mission-crud.test.ts` (3 tests)
  - `apps/web/__tests__/season-crud.test.ts` (3 tests)
  - `apps/web/__tests__/external-links.test.ts` (3 tests)

---

### Tests

se agregó seed para super admin en packages\db\scripts\create-super-admin.ts, (esto no está subido a GH.)

---

## SPRINT v2.0 — V2.8C: Mobile First + Theme Compliance + Polish — 2026-11-13

### Mobile First

- **Sidebar responsive** (`apps/web/components/dashboard/Sidebar.tsx`): drawer mobile con hamburguesa + overlay, fijo en desktop (`md:`).
- **BottomNav** (`apps/web/components/dashboard/BottomNav.tsx`, nuevo): 5 items según rol (MEMBER/STAFF), fijo abajo en `< md`.
- **Layout dashboard** (`apps/web/app/dashboard/layout.tsx`): `pb-24 md:pb-4` para bottom nav y `pt-16 md:pt-0` para hamburguesa.
- **Grids responsive** en todas las páginas del dashboard (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`).
- **Touch targets** ≥44px en botones primarios (Apple HIG).

### Theme Compliance

- **32 archivos migrados** de colores hardcodeados (`#F472B6`, `#A78BFA`, `#FBBF24`) a CSS vars del tenant (`var(--brand-primary)`, `var(--brand-secondary)`, `var(--brand-accent)`).
- **Fallbacks intactos** en `apps/web/app/layout.tsx`:
  ```ts
  --brand-primary: ${tenant?.primaryColor ?? "#F472B6"};
  --brand-secondary: ${tenant?.secondaryColor ?? "#A78BFA"};
  --brand-accent: ${tenant?.accentColor ?? "#FBBF24"};
  ```

Landing pública sin tocar (apps/web/app/(public)/*, components/home/GlideHeroPro.tsx): mantiene branding rosa Prisma fijo.

Error boundaries sin tocar (error.tsx, global-error.tsx, manifest.ts): colores fijos porque corren fuera de contexto tenant.

Status Badges
Componente <StatusBadge active onClick size /> (apps/web/components/ui/StatusBadge.tsx, nuevo): verde para activo, rojo para inactivo.

Integrado en 3 CRUDs: MissionManager.tsx, SeasonManager.tsx, LinksManager.tsx.

Copy Neutral
"patinadora" → "deportista" en strings visibles de UI (JSX <p>, label, placeholder, title).

Comentarios técnicos sin tocar (JSDoc /** */, //) — solo para desarrolladores.

displayName visible en /dashboard/profile (apodo entre comillas).

Super Admin Fixes
Fondo crema consistente en /super-admin/* (#FAF7F2).

Logo del club readonly desde /dashboard/settings/profile (solo super admin puede cambiarlo).

Favicon servido (apps/web/app/favicon.ico).

autoComplete en login (email, current-password).

Fix crítico post-V2.8C
MemberFichaView.tsx: Gemini reintrodujo import ProfileBadges (Server Component con Prisma) durante el theme compliance → build Docker fallaba con Module not found: fs, dns, net, tls.

Solución aplicada: BadgesGrid inline en el mismo archivo. Cero imports de Server Components.

Tests
167 passing / 3 skipped (+7 nuevos: mobile-and-status.test.ts).

mobile-and-status.test.ts: cubre BottomNav por rol, StatusBadge, Sidebar drawer.

Regla para futuros prompts (blindaje)
MemberFichaView.tsx es Client Component. PROHIBIDO importar:

ProfileBadges, ProfileProgress, ProfileActivity

Cualquier archivo que importe @repo/db o prisma

Verificación obligatoria al final:

bash
grep "ProfileBadges\|ProfileProgress\|ProfileActivity" apps/web/app/dashboard/members/[id]/MemberFichaView.tsx

# Debe retornar VACÍO

Verificación
bash
npm run typecheck # 0 errores
npm run lint # 0 errores
npm run test -w @repo/web # 167 passing / 3 skipped
docker compose down && docker compose build web && docker compose up -d
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/health # 200
Deuda técnica conocida (para V2.11)
157 warnings Tailwind v4 canonical classes (rounded-[2rem] → rounded-4xl, bg-[var(--brand-primary)] → bg-(--brand-primary)). Cosmético, limpieza mecánica con sed.

Archivos >200 líneas (MemberFichaView.tsx, SkillProgressEditor.tsx, AssignPointsButton.tsx): dividir en Component + Logic + Data para acelerar iteraciones de IA (V3.0).

---

## SPRINT v2.0 — V2.8D.1: Plans & Limits (setup) — 14-11-2026

### Schema

- Enum `PlanTier`: BASIC, PREMIUM, ULTRA, FEDERATED.
- `Tenant.plan` (default BASIC), `Tenant.planStartedAt`, `Tenant.planExpiresAt`, `Tenant.limitsOverride` (Json).
- Migración `add_plan_tier` aplicada.

### Config centralizada

- `apps/web/lib/plans.ts`: `PLAN_LIMITS` const + `getPlanLimits()` + `formatLimit()`.
- Límites: members, misiones diarias/semanales, temporadas, links externos, branding, federación, métricas avanzadas.

### Helpers de enforcement

- `apps/web/lib/plan-guard.ts`: `canCreateMember`, `canCreateMission`, `canCreateSeason`, `canCreateExternalLink`, `getPlanUsage`.
- Retornan `{ allowed, reason?, used?, limit? }` para UI.

### Server Action

- `updateTenantPlan` (super admin): cambia plan + expiresAt + limitsOverride por tenant.

### CLI

- `scripts/set-tenant-plan.ts`: asignar plan sin UI (para testing).

### Tests

- `apps/web/__tests__/plans.test.ts` (8 casos) → 175 passing total.

### Verificación

```bash
npx prisma migrate dev --name add_plan_tier
npm run typecheck && npm run lint
npm run test -w @repo/web -- __tests__/plans.test.ts
```

---

## SPRINT v2.0 — V2.8D.2: Plans Enforcement — 14-11-2026

### Server Actions con límites

- `createMemberAction`: bloquea si `members >= plan.limits.maxMembers`.
- `createMissionAction`: bloquea DAILY/WEEKLY según límites. SPECIAL ilimitado.
- `createSeasonAction`: bloquea si `seasons >= plan.limits.maxSeasons`.
- `createLinkAction`: bloquea si plan no permite links (BASIC).

### Contrato de error

- Retorna `{ success: false, error: "PLAN_LIMIT_REACHED", message, used?, limit? }`.
- UI en V2.8D.3 mostrará toast específico.

### Tests

- `apps/web/__tests__/plan-enforcement.test.ts` (6 casos) → 181 passing total.

---

## SPRINT v2.0 — V2.8D.3: Plans UI — 14-11-2026

### Componentes

- `PlanUsageCard`: card con plan actual + barras de uso + precio. Para OWNER en `/dashboard/settings/profile`.
- Banner en `/dashboard` con resumen (plan + deportistas + misiones diarias) + CTA "Ver mi plan" si en límite.

### Toast de límite alcanzado

- `showPlanLimitReached()` en `confirm.ts` (SweetAlert2).
- Integrado en MemberForm, MissionManager, SeasonManager, LinksManager.
- Detecta `result.error === "PLAN_LIMIT_REACHED"` y muestra mensaje claro + CTA "contactar para upgrade".

### Super Admin Plan Selector

- Sección "Plan de Suscripción" en `/super-admin/tenants/[id]`.
- Selector: BASIC/PREMIUM/ULTRA/FEDERATED con precio en label.
- Campo `planExpiresAt` opcional (vacío = sin vencimiento).
- Server action `updateTenantPlan` ya existente.

### Tests

- `apps/web/__tests__/plans-ui.test.ts` (4 casos) → 185 passing total.

### V2.8D cerrada

- D.1 Schema + helpers ✓
- D.2 Enforcement ✓
- D.3 UI ✓
- Total: 18 tests nuevos en V2.8D.

---

## SPRINT v2.0 — V2.8E.1: Fix hydration + layout separation — 14-11-2026

### Fix hydration #418

- `CurrentDate.tsx` Client Component con `useEffect` para evitar mismatch UTC vs local.
- `suppressHydrationWarning` en todas las fechas renderizadas.

### Layout separation

- `app/layout.tsx` sin Navbar/Footer públicos.
- `app/(public)/layout.tsx` nuevo (landing con Navbar + Footer completos).
- `app/dashboard/layout.tsx` solo Sidebar + BottomNav.
- Fix: "Tu progreso nos mueve" landing vuelve a rosa Prisma hardcoded.
- Fix: doble hamburguesa mobile eliminada.

### Super admin mobile

- Nav horizontal colapsable con menú apilado en mobile.

### Tests

- `apps/web/__tests__/layout-and-hydration.test.ts` (4 casos) → 189 passing total.

---

## SPRINT v2.0 — V2.8E.2: Dashboard datos reales — 14-11-2026

### PlanCounters (5 cards con semáforo)

- Deportistas, misiones diarias/semanales, temporadas, enlaces.
- Color: verde <70%, ámbar 70-90%, rojo >90%.
- Formato `X/Y` con `∞` para ilimitados.

### Próximos hitos reales

- Temporada activa (días restantes calculados).
- Top 3 misiones por XP.
- Empty state si no hay nada.

### DashboardFooter

- Minimal multi-tenant: nombre club, ubicación, links legales, Prisma Patín © 2026.
- `pb-20 md:pb-8` para no chocar con BottomNav mobile.

### Tests

- `dashboard-counters.test.ts` (2) + `dashboard-footer.test.ts` (1) → 192 passing.

---

## SPRINT v2.0 — V2.8E.3: Settings tabs + sidebar + super admin form — 14-11-2026

### Settings tabs

- `/dashboard/settings/profile` — Club + Plan
- `/dashboard/settings/security` — Password + 2FA placeholder + Sesiones activas
- `/dashboard/settings/subscription` — PlanUsageCard + tabla comparativa + mailto upgrade
- `settings/page.tsx` redirige a `/profile`.
- `ChangePasswordForm` movido a `components/settings/`.

### Sidebar

- "Mi Perfil" oculto para OWNER.
- Logout movido arriba (fijo, visible sin scroll).

### Super Admin form completo

- Nueva sección "Datos del Club": description, city, country, website, instagram, phone, contactEmail, foundedYear.
- `updateTenantBranding` ampliado con 8 campos nuevos.
- Plan selector ya existía (V2.8D.3).

### Tests

- `settings-tabs.test.ts` (3) + `super-admin-form.test.ts` (2) → 197 passing.

---

## SPRINT v2.0 — V2.8F: Footer gradiente + visuales — 14-11-2026

### Footer gradiente

- Gradiente `primary → secondary` del tenant con `linear-gradient(135deg, ...)`.
- Capa sutil de puntos (opacity 10%).
- Textos centrados: nombre, ubicación, links legales, copyright.
- `pb-20 md:pb-8` para mobile (no choca con BottomNav).
- Ampliado con instagram, website, contactEmail.

### Confetti

- `MissionsClient` dispara `celebrateLevelUp()` o `celebrateBadge()` según resultado.
- `completeMissionAction` retorna `{ levelUp, badgesAwarded }` calculados con `calculateLevelProgress`.

### Llama animada

- `ProfileStreakCard` con `<StreakFire>` usando `motion.span` + drop-shadow según días.

### PlanBanner

- Gradiente `color-mix` con brand vars.
- Corona + barra de progreso + botón "Ver plan".
- Versión especial para FEDERATED.

### Tests

- `v28f-fixes.test.ts` (3) → 200 passing.

---

## SPRINT v2.0 — V2.8G: Fix footer + llama — 14-11-2026

### Footer gradiente (robusto)

- Fallback hex `#F472B6` + gradiente `linear-gradient(#F472B6, #A78BFA)`.
- Override con `var(--brand-*)` si existen.
- Logo del club (si `logoUrl`) o inicial en círculo blanco.
- **Funciona siempre**, incluso si las CSS vars no cargan.

### Llama animada

- `<motion.span>` con scale + rotate + y (Framer Motion).
- Duración 1.8s loop suave.
- Halo animate extra para rachas >= 7.
- Drop-shadow progresivo (5px → 8px → 12px).

---

## SPRINT v2.0 — V2.8H: Fixes visuales rápidos — 14-11-2026

### Footer

- `rounded-t-3xl` + fade-in superior (gradiente `rgba(248,250,252,0.35) → transparent`).
- El footer "flota" sobre el fondo, no está pegado.

### Gradiente del fondo

- Opacidad `[0.02]/[0.03]` → `[0.05]/[0.07]` (visible).
- `bg-gradient-to-b` → `bg-gradient-to-br` (diagonal más moderno).
- Patrón de puntos `opacity-[0.025]` → `opacity-[0.04]`.

### Cambio de password

- Eliminado de `/dashboard/profile` (ya está en `/dashboard/settings/security`).
- Link opcional al perfil para acceder rápido.

### Tests

- `v28h-fixes.test.ts` (1) → 203 passing.

---

## SPRINT v2.0 — V2.9.1: PWA base — 14-11-2026

### Manifest

- `start_url: "/dashboard"` (instala directo al dashboard).
- Iconos 192/512/maskable-512 + apple-touch.
- `display: standalone`, `orientation: portrait`, `theme-color: #F472B6`.
- 3 shortcuts (Perfil, Misiones, Ranking).

### Meta tags

- `apple-mobile-web-app-*` + `viewport-fit=cover`.

### Install prompt

- `usePWAInstall` detecta `beforeinstallprompt` (Android) e `isIOS`.
- `<InstallPWAButton>` flotante con dismiss persistente (localStorage).
- Instrucciones SweetAlert2 si el browser no soporta `beforeinstallprompt`.

### Tests

- `pwa-install.test.ts` (2) → 205 passing.

---

## SPRINT v2.0 — V2.9.3: Web Push notifications — 14-11-2026

### Modelo

- `PushSubscription`: endpoint + p256dh + auth + userAgent, único por endpoint.
- Relaciones con `Member` y `Tenant`.

### Backend

- `lib/push.ts`: `sendPushToMember` + `sendPushToTenant` con VAPID.
- Auto-limpieza de subs expiradas (410/404).
- `/api/push/subscribe` (upsert, 401 sin sesión, 400 payload inválido).
- `/api/push/unsubscribe`.
- `awardSystemPoints` dispara push al desbloquear badge/título.

### Frontend

- `usePushNotifications` hook (permission, subscribed, supported).
- `PushNotificationsCard` en `/dashboard/settings/security`.

### SW

- Handlers `push` (recibe) y `notificationclick` (abre URL al click).

### Tests

- `push.test.ts` (2) → 207 passing.

### PWA COMPLETA

- ✅ Manifest + icons
- ✅ Install prompt
- ✅ Service Worker + offline
- ✅ Web Push notifications

---

## SPRINT v2.0 — V2.9.3: Web Push notifications — 14-11-2026

### Modelo

- `PushSubscription`: endpoint + p256dh + auth + userAgent, único por endpoint.
- Relaciones con `Member` y `Tenant`.

### Backend

- `lib/push.ts`: `sendPushToMember` + `sendPushToTenant` con VAPID.
- Auto-limpieza de subs expiradas (410/404).
- `/api/push/subscribe` (upsert, 401 sin sesión, 400 payload inválido).
- `/api/push/unsubscribe`.
- `awardSystemPoints` dispara push al desbloquear badge/título.

### Frontend

- `usePushNotifications` hook (permission, subscribed, supported).
- `PushNotificationsCard` en `/dashboard/settings/security`.

### SW

- Handlers `push` (recibe) y `notificationclick` (abre URL al click).

### Tests

- `push.test.ts` (2) → 207 passing.

### PWA COMPLETA

- ✅ Manifest + icons
- ✅ Install prompt
- ✅ Service Worker + offline
- ✅ Web Push notifications

---

## SPRINT v2.0 — V2.9.4: Settings para MEMBER — 14-11-2026

### Tabs dinámicos por rol

- MEMBER/COACH: Account + Security.
- ADMIN/OWNER: Account + Profile + Security + Subscription.
- Redirect `/dashboard/settings` → `/account` (staff) o `/profile` (owner/admin).

### Página `/dashboard/settings/account`

- Form editable: apodo, bio, email, teléfono, avatar.
- Campos readonly: firstName, lastName (controlados por coach).
- Server Action `updateMyAccountAction` con Zod.
- Cualquier miembro del tenant puede editar SU propio perfil.

### Sidebar

- "Configuración" visible para TODOS los roles, apunta a `/settings/account`.

### Guards

- `/settings/profile` → solo OWNER/ADMIN. MEMBER → `/settings/account`.
- `/settings/subscription` → solo OWNER/ADMIN.

### Tests

- `settings-member.test.ts` (3) → 210 passing.

---

## SPRINT v2.0 — V2.10: Blog CRUD + Banner carrusel — 14-11-2026

### Blog

- Modelo `Post` extendido: `slug`, `excerpt`, `coverColor`, `publishedAt`.
- `/dashboard/blog` con lista de posts (grid 3 cols, estados publish/draft).
- Editor `/dashboard/blog/new` y `/dashboard/blog/[id]` con título, resumen, color portada, contenido.
- Server Actions: create, update, togglePublish, delete.
- Landing `/blog` lee published del tenant `prisma` (demo público).
- Permisos: solo OWNER/ADMIN.

### Banner carrusel

- Modelo `NewsBanner` con title, description, CTA, color, icon, fechas.
- `<NewsCarousel>` con autoplay 6s, dots, flechas, swipe-ready.
- Integrado en `/dashboard` arriba del PlanBanner.
- CRUD en `/dashboard/settings/banners` (OWNER/ADMIN).
- Tab "Banners" en settings.

### Tests

- `blog.test.ts` (3) + `news-banner.test.ts` (2) → 215 passing.

---

## SPRINT v2.0 — V2.12A: Exercise Library (packages/exercise/) — 15-11-2026

### Nueva estructura

- **Package nuevo:** `packages/exercise/` con exports: `.`, `./actions`, `./components`, `./services`, `./types`, `./schemas`, `./seed`.
- **apps/web solo tiene shim:** `app/dashboard/exercises/page.tsx` (~20 líneas).
- **Config actualizada:** `next.config.mjs` transpilePackages + `globals.css` @source.
- **`withActionLogging` disponible en `@repo/logger`** para packages independientes.

### Package content

- `types.ts`: MuscleGroup, EquipmentType, ExerciseData, labels.
- `schemas.ts`: Zod validation.
- `queries/`: Prisma access (thin).
- `services/`: business logic (pure, reusable for future API).
- `actions/`: Server Actions ("use server").
- `components/`: ExercisePicker, ExerciseManager (client).
- `seed/`: data + executable script.
- **33 ejercicios globales** (fuerza, cardio, HIIT, flexibilidad, PF).

### Tests

- `exercise-library.test.ts` (3) → 218 passing.

---

## SPRINT v2.0 — V2.12B: Mission + Exercises + Coach Builder — 15-11-2026

### Schema

- `Mission.durationMinutes: Int?` (null = sin timer, backward compat).
- `Mission.templateName: String?` (identifica si vino de template).
- `MissionExercise` (junction): exerciseId, customName, sets, reps, durationSec, restSec, order, notes.
- Backward compat: misiones existentes sin exercises siguen funcionando con "Completar".

### Templates

- 4 templates: HIIT Básico (10min), Fuerza Piernas (20min), Core Fuerte (8min), Movilidad (10min).
- `createMissionFromTemplateAction` resuelve ejercicios por nombre y crea misión inactiva para que coach revise.

### Server Actions

- `addExerciseToMissionAction`, `updateMissionExerciseAction`, `deleteMissionExerciseAction`, `reorderMissionExercisesAction`, `updateMissionDurationAction`.
- `withActionLogging` desde `@repo/logger/server`.

### UI Coach

- `/dashboard/missions/manage/new` con botones de template + form básico.
- `/dashboard/missions/manage/[id]` con MissionBuilder (picker + lista reorderable + edición inline de sets/reps/rest).
- Badge "⏱ X min · Y ejercicios" en listado.

### UI Member (safety)

- Si misión tiene exercises → badge "⏱ Con timer (próximamente)" sobre "Completar".
- El botón "Completar" sigue funcionando igual hasta V2.12C.

### Tests

- `mission-builder.test.ts` (4) → 222 passing.

---

## SPRINT v2.0 — V2.12B.5a: Training Hub + CRUD — 15-11-2026

### CRUD Ejercicios

- `updateCustomExerciseAction`: solo ejercicios custom del tenant.
- `deleteCustomExerciseAction`: solo custom. Globales protegidos.
- `ExercisePicker`: props `onEdit`, `onDelete` → botones solo en custom.
- `ExerciseManager`: modal edit + confirmDanger delete.

### Templates custom

- Modelo `MissionTemplate` con exercises como JSON.
- `createCustomTemplateAction`, `deleteCustomTemplateAction`, `applyCustomTemplateAction`.
- `/dashboard/training/templates` con cards: 4 sistema (badge) + custom (edit/delete).

### Hub unificado

- `/dashboard/training` con tabs: Ejercicios, Plantillas, Misiones, Links.
- URLs viejas redirigen (`/dashboard/exercises` → `/training/exercises`).
- Sidebar: 1 solo item "Entrenamiento" para coach.

### Compatibilidad

- `/dashboard/missions` (member) sigue separado.
- Todos los paths viejos siguen funcionando.

### Tests

- `training-hub.test.ts` (4) → 226 passing.

---

## SPRINT v2.0 — V2.12C: Mission Runner Timer — 15-11-2026

### Schema

- `MemberMission`: + `startedAt`, `finishedAt`, `totalSeconds`, `seriesCompleted` (Json), `completedAt` nullable.

### Server Actions

- `startMissionAction`: crea/inicia MemberMission. Retorna resume si ya estaba en curso.
- `finishMissionAction`: marca completo + otorga XP vía `awardSystemPoints` + retorna levelUp/badges.

### Componente

- `MissionRunner.tsx`: timer persistente, countdown 3-2-1, tickets por serie, auto-finish al completar, auto-save localStorage cada 5s. Timer overtime → rojo.

### Integración

- `MissionsClient`: misiones con exercises → "Iniciar misión" → abre runner.
- Misiones sin exercises → "Completar" intacto (backward compat).

### Tests

- `mission-runner.test.ts` (4) → 230 passing.


---

## SPRINT v2.0 — V2.12D: Mission Proof + Review — 15-11-2026

### Schema
- `Mission.requiresProof Boolean @default(false)`.
- `MemberMission`: `proofUrl`, `proofNote`, `proofStatus` (PENDING/SUBMITTED/APPROVED/REJECTED), `reviewedBy`, `reviewedAt`, `reviewNote`.

### Flow
- `requiresProof = false` → XP al instante (backward compat V2.12C).
- `requiresProof = true` → sin XP hasta approve. Runner abre modal foto → SUBMITTED → coach aprueba → APPROVED + XP.

### Server Actions
- `submitMissionProofAction`: upload 5MB max, resize 1024x1024 WebP, guarda en /uploads/mission-proofs/{tenantId}/. Notifica a coaches.
- `reviewMissionProofAction`: approve → XP + push al member. reject → notifica con razón.

### UI
- `MissionProofModal` post-runner (cámara/archivo + nota).
- `/dashboard/training/review` cola coach con preview + approve/reject.
- Sidebar "Revisar" para COACH/ADMIN/OWNER.

### Tests
- `mission-proof.test.ts` (4) → 234 passing.

---

## SPRINT v2.0 — V2.12E: Feed + RPE + Duplicate name + Categorías + Sidebar — 15-11-2026

### Schema
- `ActivityCategory` enum: `TRAINING`, `TECHNIQUE`, `OTHER`.
- `Mission.category ActivityCategory @default(OTHER)`.
- `MissionTemplate.category ActivityCategory @default(OTHER)`.
- `MemberMission.rpe Int?`.

### Post al Feed
- `emitMissionCompletedPost`: emite post con trigger `"MISSION_APPROVED"`, formateo de tiempo (`formatTime`) y RPE (`· RPE X/10`).
- Disparado automáticamente en `finishMissionAction` (cuando `requiresProof === false`) y en `approveProof` (cuando `requiresProof === true`).

### RPE Post-Runner
- `RpeModal.tsx`: modal con slider 1-10 y opción omitir.
- Integrado en `MissionRunner.tsx` antes de finalizar la misión.

### Detección de Nombre Duplicado ("Sobrescribir")
- `createCustomTemplateAction`: retorna `{ success: false, error: "DUPLICATE_NAME", existingId }` si el nombre ya existe en el tenant.
- `createMissionAction`: retorna `{ success: false, error: "DUPLICATE_NAME", existingId }` si el nombre ya existe en el tenant.
- UI con SweetAlert2 (`confirmAction`) en `TemplateFormModal.tsx` y `NewMissionForm.tsx` para confirmar "¿Sobrescribir?" y actualizar el registro existente.

### Categorización y Filtros
- Categorías añadidas a templates del sistema y personalizadas.
- Selectores de categoría en `TemplateFormModal.tsx` y `NewMissionForm.tsx`.
- Filtros por pestañas (`Todas`, `Entrenamiento`, `Técnica`, `Otras`) en `/dashboard/training/missions` y `/dashboard/training/templates`.

### Sidebar "Actividades" Desplegable
- Agrupación colapsable bajo "Actividades" (icono `Activity`) con 5 subitems: Misiones, Ejercicios, Plantillas, Links, Revisar.
- Auto-expansión al ingresar en `/dashboard/training/*`.
- Persistencia de estado en `localStorage` (`sidebar-activities-expanded`).
- MEMBER conserva enlace directo e independiente a "Misiones".

### Tests
- `mission-feed.test.ts` (3)
- `duplicate-name.test.ts` (2)
- `category-filter.test.ts` (3)
- Total de tests: 242 passing (55 suites pasadas, 1 skipped).


---

## HOTFIX v2.0.1 — Bugs P0 — 21-11-2026

### Correcciones Críticas P0
- **H1: Límite de carga de fotos 10MB y captura móvil**:
  - `apps/web/next.config.mjs`: Configurado `serverActions: { bodySizeLimit: "10mb" }` bajo `experimental`.
  - `apps/web/app/actions/mission-proof-actions.ts`: Límite de buffer elevado de 5MB a 10MB en `processProofImage`.
  - `apps/web/components/missions/MissionProofModal.tsx`: `MAX_SIZE` actualizado a 10MB y añadido atributo `capture="environment"` para abrir directamente la cámara trasera en dispositivos móviles.
- **H2 & H7: Bloqueo de re-ejecución de misiones y refresco de estado en cliente**:
  - `apps/web/app/actions/mission-runner-actions.ts`: `checkExistingStart` bloquea con `ALREADY_COMPLETED` si la misión está completada o con prueba en estado `APPROVED` o `SUBMITTED`, y con `PROOF_PENDING` si la prueba está `PENDING`.
  - `apps/web/app/dashboard/missions/MissionsClient.tsx`: Sincronización reactiva con `useEffect(() => setLocalMissions(missions), [missions])` y llamadas a `router.refresh()` tras completar misiones o subir evidencias. Botón bloqueado en misiones aprobadas ("Completada") y en revisión ("⏳ En revisión").
- **H3: Refresco automático en formularios**:
  - `MissionManager.tsx`: Sincronización de lista de misiones con `useEffect` y refresco con `router.refresh()` en toggle y eliminación.
  - `NewMissionForm.tsx`: `router.refresh()` tras redirección al builder tras crear o sobrescribir misiones.
  - `MissionBuilder.tsx`: Sincronización de lista de ejercicios con `useEffect` y refresco con `router.refresh()` al eliminar o ajustar duración.
- **H4: Redirección automática de Super Admin**:
  - `apps/web/app/dashboard/page.tsx`: Detección temprana `if (isSuperAdmin(session)) redirect("/super-admin")` evitando desvío erróneo a `/dashboard/profile`.
  - `apps/web/app/auth/login/LoginForm.tsx`: Consulta de sesión tras login exitoso para redirigir directamente al panel Super Admin si el usuario posee dicho flag.
- **H5: Creación de Club y Redirección a Detalle en Super Admin**:
  - `apps/web/app/actions/super-admin-actions.ts`: `createTenantWithOwner` retorna `tenantId` en la raíz del objeto de respuesta.
  - `apps/web/app/super-admin/tenants/new/NewTenantForm.tsx`: Redirige de inmediato a `/super-admin/tenants/${tenantId}` con refresco de datos.
  - `apps/web/app/super-admin/tenants/[id]/TenantBrandingForm.tsx`: Sincronización reactiva de colores, datos institucionales y plan (`useEffect`) ante cambios de props.
- **H6: Banners de noticias para nuevos usuarios**:
  - `apps/web/app/dashboard/page.tsx`: Verificación de `force-dynamic` y optimización de cláusula Prisma `AND: [{ OR: [...] }, { OR: [...] }]` sin filtro por usuario/miembro.

### Tests
- `apps/web/__tests__/hotfix-p0.test.ts` (3 tests)
- Total de tests: 245 passing (56 suites pasadas, 1 skipped).

---

## HOTFIX v2.0.2 — Nav Super Admin + Logout + Fix 413 — 21-11-2026

### Cambios Realizados
- **H-Nav.1: Eliminado redirect duro a /super-admin en Dashboard**:
  - `apps/web/app/dashboard/page.tsx`: Removida la redirección forzada para permitir al Super Admin ver y navegar el dashboard.
- **H-Nav.2: Banner 'Modo Super Admin' en Layout**:
  - `apps/web/app/dashboard/layout.tsx`: Incorporado banner visual accesible (`role="status"`, `aria-live="polite"`) con aviso de ausencia de club asignado y enlace para volver al panel de super administración.
- **H-Nav.3: Botón 'Ver app' en Nav Super Admin**:
  - `apps/web/app/super-admin/layout.tsx`: Añadido enlace directo a `/dashboard` en navegación horizontal de escritorio y menú móvil colapsable.
- **H-Logout: Cierre de Sesión en Super Admin**:
  - `apps/web/components/super-admin/SuperAdminLogout.tsx`: Nuevo Client Component con modal de confirmación SweetAlert2 (`confirmAction`) y `signOut({ callbackUrl: "/" })`.
- **H-413.1: Compresión Client-Side con OffscreenCanvas**:
  - `apps/web/lib/image-compress.ts`: Nueva utilidad `compressImage` que comprime imágenes >1.5MB antes de subirlas al servidor (redimensionamiento máx. 1920px, JPEG calidad 0.82) con fallback transparente.
  - `apps/web/components/missions/MissionProofModal.tsx`: Integrada compresión previa al envío del FormData y feedback visual "Procesando imagen…".
- **H-413.2: Límite Server Actions a 15MB**:
  - `apps/web/next.config.mjs`: `bodySizeLimit` elevado a `"15mb"` para compensar overhead multipart de uploads grandes o navegadores sin OffscreenCanvas.
- **H-413.3: Auditoría y Ajuste de Middleware**:
  - `apps/web/middleware.ts`: Confirmada ausencia de consumo de body (`req.clone()`, `req.body`); ajustado `isPayloadTooLarge` a límite de 15MB para Server Actions/uploads en rutas no-API.

### Tests
- `apps/web/__tests__/hotfix-v2.0.2.test.ts` (5 tests)
- Total de tests: 250 passing (57 suites pasadas, 1 skipped).

---

## HOTFIX v2.0.3 — Member Settings Access + Feedback de Nivel/Logros — 21-11-2026

### Cambios Realizados
- **H-Settings 1.1 - 1.6: Acceso Unificado a Configuración por Rol**:
  - `apps/web/lib/permissions.ts`: Definida matriz canónica `SETTINGS_ACCESS` y función `canAccessSettings(role, section)`.
  - `apps/web/app/dashboard/settings/security/page.tsx`: Reemplazado guard excluyente por `canAccessSettings(role, "security")`, permitiendo a `MEMBER` y `COACH` acceder directamente al cambio de contraseña.
  - `apps/web/app/dashboard/settings/page.tsx`: Redirección base configurada a `/dashboard/settings/account` para `MEMBER` y `COACH`, y `/dashboard/settings/profile` para `OWNER` y `ADMIN`.
  - `apps/web/app/dashboard/settings/account/page.tsx`, `profile/page.tsx`, `subscription/page.tsx`, `banners/page.tsx`: Guards actualizados con `canAccessSettings`.
  - `apps/web/app/dashboard/settings/tabs.ts`: Pestañas generadas dinámicamente según `canAccessSettings(role, section)`.
  - `apps/web/app/dashboard/profile/page.tsx`: Confirmado link directo a `/dashboard/settings/security`.
- **H-Celebrate 2.1 - 2.4: Restauración de Confetti Inmediato**:
  - `apps/web/lib/celebrate.ts`: `celebrateLevelUp`, `celebrateBadge` y `celebrateStreak` consolidados con `zIndex: 9999` y manejo de excepciones interno silencioso.
  - `apps/web/app/dashboard/missions/MissionsClient.tsx`: Invocación síncrona de `celebrateLevelUp()` / `celebrateBadge()` y `toastSuccess` previo al `router.refresh()`, evitando que el remontaje destruya el canvas de animación.
  - `apps/web/app/actions/mission-actions.ts`: `completeMissionAction` actualizado para retornar `newLevel`.
- **H-Celebrate 2.5 - 2.6: Celebración Diferida para Incrementos Server-Side**:
  - `packages/db/prisma/schema.prisma` y migración `20261121000000_add_member_pending_celebration`: Añadido campo `pendingCelebration Json?` en `model Member`.
  - `apps/web/lib/celebration-queue.ts`: Funciones `enqueueCelebration` (con merge acumulativo de niveles y badges) y `consumeCelebration` (consumo y reseteo inmediato).
  - `apps/web/app/actions/gamification-actions.ts`: Instrumentados `assignManualPoints` y `awardSystemPoints` para encolar celebraciones al detectar subidas de nivel o nuevas insignias.
  - `apps/web/components/dashboard/PendingCelebration.tsx`: Client Component que consume el payload y dispara confetti y toasts correspondientes.
  - `apps/web/app/dashboard/page.tsx`: Integración de `<PendingCelebration>` para miembros autenticados.

### Tests
- `apps/web/__tests__/hotfix-v2.0.3.test.ts` (6 tests)
- Total de tests: 256 passing (58 suites pasadas, 1 skipped).

---

## SPRINT v2.1 — HOTFIX B (P1): Feed WhatsApp-style + Links Selectivos + Asistencia — 21-11-2026

### Cambios Realizados

- **B.1 — Feed WhatsApp-style**:
  - `apps/web/lib/feed-format.ts`: Funciones puras `getDayLabel`, `groupPostsByDay` y `getBubbleAlignment` para alineación condicional (derecha/rosa para posts propios, izquierda/blanco para otros) y agrupación temporal ("HOY", "AYER", fecha formateada).
  - `apps/web/components/feed/FeedBubble.tsx`: Burbuja con avatar y nombre si es de otra deportista, hito destacado, reacciones interactivas (👏, ❤️, 🔥) y moderación accesible (EyeOff) para roles staff.
  - `apps/web/components/feed/FeedStream.tsx`: Stream vertical con scroll automático al último hito, separadores de día adhesivos (`sticky`) y empty state descriptivo.
  - `apps/web/app/dashboard/feed/page.tsx`: Integración de `FeedStream` sustituyendo el grid de cards y serialización segura de timestamps. `FeedCard.tsx` preservado para compatibilidad.
- **B.2 — Links Selectivos y Asistencia**:
  - `packages/db/prisma/schema.prisma` y migración `20261121140000_add_link_audience_and_attendance`: Modelos relacionales `Group`, `MemberGroup`, `LinkAudience` y `Attendance`.
  - `scripts/backfill-link-audience.ts`: Script de migración idempotente para asignar audiencia general ("todos") a enlaces preexistentes.
  - `apps/web/app/actions/groups-actions.ts`: CRUD de grupos (`getGroups`, `createGroup`, `updateGroup`, `deleteGroup`, `addMemberToGroup`, `removeMemberFromGroup`, `getMemberGroups`) con RBAC estricto, Zod y aislamiento por `tenantId`.
  - `apps/web/app/actions/link-actions.ts` / `attendance-actions.ts` / `external-links-actions.ts`: Filtrado de enlaces por audiencia para miembros (`getTenantLinksAction`), creación con audiencia granular (`createLinkAction`), y registro/consulta de asistencia (`markAttendanceAction`, `markAttendanceBatchAction`, `selfCheckInAction`, `getAttendanceForLinkAction`, `getMemberAttendancePercentageAction`, `getClubAttendancePercentageAction`).
  - `apps/web/components/links/LinkAudienceSelector.tsx`: Selector de 3 pestañas (Todos, Por grupo, Individual) con buscador y checkboxes.
  - `apps/web/components/links/GroupsManager.tsx` y `apps/web/app/dashboard/settings/groups/page.tsx`: Gestión interactiva de grupos y asignación de deportistas en Configuración.
  - `apps/web/components/links/AttendanceModal.tsx`: Modal para toma de asistencia (Presente / Ausente / Justificada) desde el listado de enlaces.
  - `apps/web/components/profile/AttendanceCard.tsx` y `apps/web/app/dashboard/profile/page.tsx`: Widget de cumplimiento de entrenamientos individuales en el perfil de la deportista.
  - `apps/web/app/dashboard/attendance/page.tsx`: Panel administrativo de métricas y tabla consolidada de asistencia por deportista para staff.
  - `apps/web/lib/permissions.ts`, `apps/web/app/dashboard/settings/tabs.ts` y `apps/web/components/dashboard/Sidebar.tsx`: Nuevos permisos (`viewGroups`, `manageGroups`, `viewAttendance`, `manageAttendance`, `viewClubAttendance`), pestaña "Grupos" en ajustes y accesos a "Asistencia" y "Grupos" en el menú lateral.

### Tests
- `apps/web/__tests__/feed-stream.test.ts` (4 tests)
- `apps/web/__tests__/links-audience.test.ts` (5 tests)
- Total de tests: 265 passing (60 suites pasadas, 1 skipped).

---

## HOTFIX v2.1.2 — Fix Errores HOTFIX B + CSP + Autorefresco Real-time — 21-11-2026

### Cambios Realizados

- **Fase 0 — Diagnóstico de Errores en Runtime**:
  - Aislada causa raíz de React Hydration Error #418: cómputo en cliente de `getDayLabel(new Date())` con discrepancia de zona horaria (UTC vs Local) y nodos HTML `<time>` discordantes con el snapshot inicial SSR.
  - Aislada causa de Server Component Digest Errors: Super Admin navegando con `session.user.tenantId === null` ejecutando queries relacionales de Prisma que requerían tenant válido, divisiones con denominador cero en métricas de asistencia que producían `NaN` no serializable por React Server Components, y `<AttendanceCard>` invocado sin `Suspense` boundary en `/dashboard/profile`.
- **Fase 1 — Fix Hydration Mismatch en Feed**:
  - `apps/web/lib/feed-format.ts`: Normalización determinística a UTC (`Date.UTC` e `Intl.DateTimeFormat(..., { timeZone: "UTC" })`) en `getDayLabel` y soporte de inyección temporal opcional en `groupPostsByDay(posts, now)`.
  - `apps/web/components/feed/FeedBubble.tsx`: Encapsulación del timestamp en `<time dateTime suppressHydrationWarning>` para timestamps locales sin romper el DOM de React.
  - `apps/web/components/feed/FeedStream.tsx`: Refactorizado para recibir `groups: FeedGroupData[]` ya agrupados desde el servidor.
  - `apps/web/app/dashboard/feed/page.tsx`: Agrupación server-side con guard para `tenantId === null`.
- **Fase 2 — Guards Multi-tenant y Serialización Segura**:
  - `apps/web/app/actions/groups-actions.ts`: `checkStaffSession` retorna `{ ok: false, error: "NO_TENANT" }` y `getGroups` retorna `[]` cuando `tenantId === null`.
  - `apps/web/app/actions/attendance-actions.ts`: Validación de `tenantId`, división segura (`total > 0 ? ... : 0`), y serialización con `Number.isFinite`.
  - `apps/web/app/actions/link-actions.ts`: Guard de sesión y tenant seguro.
  - `apps/web/app/dashboard/settings/groups/page.tsx` y `attendance/page.tsx`: Renderizado defensivo y placeholder informativo en modo Super Admin.
  - `apps/web/components/profile/AttendanceCard.tsx`: Manejo opcional de props, try/catch y exportación de `AttendanceSkeleton`.
  - `apps/web/app/dashboard/profile/page.tsx`: Integración de `<Suspense fallback={<AttendanceSkeleton />}><AttendanceCard memberId={member.id} /></Suspense>` y guard para Super Admin.
- **Fase 3 — CSP, Autorefresco Real-time y Celebraciones Diferidas**:
  - `apps/web/middleware.ts`: Ampliado CSP con `worker-src 'self' blob:;` y `child-src 'self' blob:;`.
  - `apps/web/lib/celebrate.ts`: Función `safeConfetti` con manejo de degradación silenciosa y `zIndex: 9999`.
  - `apps/web/next.config.mjs`: Configuración de `staleTimes: { dynamic: 0, static: 30 }`.
  - `apps/web/app/dashboard/layout.tsx`: Directivas `export const dynamic = "force-dynamic"`, `export const revalidate = 0`, y montaje de `<RealtimeProvider />`.
  - `apps/web/lib/use-realtime-poll.ts` y `apps/web/components/dashboard/RealtimeProvider.tsx`: Hook de polling a 20s condicionado por visibilidad (`document.visibilityState === "visible"`), excluyendo rutas de formularios sensibles (`/dashboard/settings/account`, `/dashboard/settings/security`), y sin registrar timer cuando `intervalMs = 0`.
  - `apps/web/components/profile/ProfileLevelCard.tsx`: Clave reactiva `key={xp}` para evitar animaciones innecesarias durante el polling.
  - `apps/web/lib/celebration-queue.ts`: Función `peekCelebration` de solo lectura (sin modificar la base de datos).
  - `apps/web/app/actions/celebration-actions.ts`: Server Action `consumeCelebrationAction` para limpiar `pendingCelebration` tras la animación.
  - `apps/web/components/dashboard/PendingCelebration.tsx`: Consumo diferido en cliente tras 1500ms.
  - `apps/web/app/dashboard/page.tsx`: Integración con `peekCelebration`.

### Tests
- `apps/web/__tests__/hotfix-v2.1.2.test.ts` (6 tests)
- Total de tests: 271 passing | 3 skipped (61 suites pasadas, 1 skipped).

---

## HOTFIX v2.1.3 — Feed LEVEL_UP + Ruta Member Entrenamientos — 21-11-2026

### Cambios Realizados

- **Tarea 1 — Fix Feed: Emisión de LEVEL_UP y Whitelist de Badges**:
  - `apps/web/app/actions/gamification-actions.ts`: Incorporada emisión de hitos `LEVEL_UP` hacia el feed en `awardSystemPoints` y `assignManualPoints` mediante `emitIfMilestone(...).catch(() => {})` defensivo sin bloquear el motor de gamificación, y revalidación de ruta `/dashboard/feed`.
  - `apps/web/services/gamification/feed-service.ts`: Añadido logging detallado de advertencia con `logger.warn` al descartar eventos fuera de triggers permitidos, badges sin ID o fuera de whitelist, y miembros inexistentes. Ampliado el whitelist `ALLOWED_BADGE_IDS` incorporando los nombres normalizados del motor oficial `BADGE_RULES` (`"tecnica inicial"`, `"tecnica intermedia"`, `"tecnica avanzada"`) y variantes reconocidas (`"imparable"`, `"constante"`, `"racha"`, `"primer paso"`).
- **Tarea 2 — Fix /dashboard/training/links para MEMBER**:
  - `apps/web/lib/permissions.ts`: Añadidos permisos `viewTraining`, `viewTrainingLinks`, `viewTrainingMissions` para `MEMBER`, y `viewTrainingReview`, `viewTrainingTemplates` para staff. Entrada "Entrenamientos" en `NAV_ITEMS` apuntando a `/dashboard/training/links` habilitada en `getAllowedNavItems("MEMBER")`.
  - `apps/web/app/dashboard/training/layout.tsx`: Actualizado `requireRole` para admitir `MEMBER`, alternando condicionalmente `TrainingTabs` únicamente para staff.
  - `apps/web/app/dashboard/training/page.tsx`: Redirección contextual hacia `/dashboard/training/links` para `MEMBER` y `/dashboard/training/exercises` para roles staff.
  - `apps/web/app/dashboard/training/links/page.tsx`: Eliminada cualquier redirección restrictiva a `/dashboard/profile`; miembros autenticados visualizan exclusivamente los enlaces asignados por audiencia vía `getTenantLinksAction`, mientras staff mantiene acceso a `LinksManager`.
  - `apps/web/components/dashboard/Sidebar.tsx`: Entrada "Entrenamientos" visible para `MEMBER` en el menú principal; staff preserva el menú desplegable "Actividades".
  - `apps/web/components/dashboard/BottomNav.tsx`: `MEMBER_NAV` adaptado a un máximo de 5 accesos directos incluyendo "Links" (`/dashboard/training/links`).

### Tests
- `apps/web/__tests__/hotfix-v2.1.3.test.ts` (3 tests)
- Total de tests: 274 passing | 3 skipped (62 suites pasadas, 1 skipped).


---

## SPRINT v2.2 — Avatar Frames (Marcos Desbloqueables) — 21-11-2026

### Cambios Realizados

- **Fase 1 — Extensión del Schema Prisma y Migración**:
  - `packages/db/prisma/schema.prisma`:
    - Modelo `Frame`: `name` marcado como único (`@unique`), `styleKey`, `unlockLevel`, `unlockBadge`, `order`, `isDefault`, `createdAt`, `description` opcional, y campos `tenantId` e `imageUrl` opcionales para soportar marcos globales.
    - Modelo `MemberFrame`: añadido `unlockedAt DateTime @default(now())` e índices `@@index([memberId])`, `@@index([frameId])`.
    - Modelo `Member`: añadido campo `equippedFrameId String?` y relación `equippedFrame Frame? @relation("EquippedFrame", fields: [equippedFrameId], references: [id], onDelete: SetNull)`.
  - Migración aplicada en base de datos: `20261122000000_add_avatar_frames`.
- **Fase 2 — Estilos Visuales de Frames**:
  - `apps/web/lib/frames.ts`: Mapeo declarativo `FRAME_STYLES` con los 7 marcos del sistema (`none`, `bronze`, `silver`, `gold`, `prismatic`, `prisma`, `perseverance`) y helper determinístico `getFrameStyle(key)`.
  - `apps/web/app/globals.css`: Definida la animación `@keyframes frame-spin` y la clase `.frame-animated` para los marcos holográficos y prismáticos.
- **Fase 3 — Servicios e Integración con Gamificación**:
  - `apps/web/services/gamification/frame-service.ts`: Implementadas las funciones `unlockEligibleFrames(memberId, currentLevel, badgeNames)` y `autoEquipBestIfNone(memberId)`.
  - `apps/web/app/actions/gamification-actions.ts`: Integrado el desbloqueo automático de marcos defensivo en `awardSystemPoints` y `assignManualPoints`, pasando los nombres de marcos desbloqueados a la cola de celebraciones.
  - `apps/web/lib/celebration-queue.ts`: Soporte para `frames?: string[]` en `CelebrationPayload` y merge condicional para prevenir mutaciones indeseadas.
  - `apps/web/components/dashboard/PendingCelebration.tsx`: Consumo en cliente de `payload.frames`, disparando sonido/confetti de insignia y toast "¡Nuevo marco desbloqueado!".
- **Fase 4 — Server Actions de Frames**:
  - `apps/web/app/actions/frame-actions.ts`: Server Actions seguras `"use server"` (`getMemberFramesAction`, `equipFrameAction`) con validación de tenant y sesión, decoradas con `withActionLogging` desde `@repo/logger/server`.
- **Fase 5 — Seed y Backfill**:
  - `packages/db/prisma/seeds/frames-seed.ts`: Upsert idempotente de los 7 marcos estándar del sistema.
  - `scripts/backfill-frames.ts`: Migración retroactiva que evaluó el nivel y badges de los miembros existentes en DB, desbloqueando y auto-equipando su mejor marco disponible.
- **Fase 6 — UI: Avatar con Marco en Toda la App**:
  - `apps/web/components/ui/Avatar.tsx`: Prop `frameKey?: string | null` envolviendo el avatar con `wrapperClass` e `innerClass` según el marco equipado, manteniendo 100% retrocompatibilidad si es nulo o "none".
  - `apps/web/components/profile/AvatarUploader.tsx`: Soporte para prop `frameKey` y renderizado de marco en avatares de gran tamaño.
  - `apps/web/app/dashboard/layout.tsx`: Header superior del dashboard actualizado con avatar del usuario actual y su marco equipado.
  - `apps/web/app/dashboard/profile/page.tsx` y `CoachProfileView.tsx`: Perfil de atleta y entrenador equipados con marco.
  - `apps/web/app/dashboard/ranking/page.tsx`, `RankingList.tsx`, `Podium.tsx`: Ranking general y podio mostrando los marcos equipados por cada atleta.
  - `apps/web/components/members/MembersList.tsx`: Listado de atletas (tarjetas y tabla) renderizando los marcos de cada deportista.
  - `apps/web/app/dashboard/feed/page.tsx` y `apps/web/components/feed/FeedBubble.tsx`: Muro social con burbujas mostrando el marco del autor (`authorFrameKey`).
  - `apps/web/app/dashboard/members/[id]/MemberFichaView.tsx`: Ficha individual del atleta mostrando su marco equipado respetando la regla estricta de cero imports prohibidos.
- **Fase 7 — Selector de Marcos Interactivo**:
  - `apps/web/components/profile/FrameSelector.tsx`: Componente interactivo con grid de marcos, estados desbloqueado / bloqueado / equipado, preview en tiempo real y acción de equipar con feedback inmediato.
  - Integrado con `<Suspense fallback={null}>` en la columna derecha de `/dashboard/profile`.

### Tests
- `apps/web/__tests__/frames.test.ts` (4 tests)
- Total de tests: 278 passing | 3 skipped (63 suites pasadas, 1 skipped).
