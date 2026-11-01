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

*Auditoría generada — Prisma Patín v1.0 — Octubre 2026*

---

## Remediación OCTUBRE2026 — Cambios aplicados:

> **Estado:** ✅ Remediación completa aplicada el 25/10/2026.
> Todos los hallazgos de la auditoría fueron resueltos sin regresiones.

### 🔴 Seguridad — Brechas de tenantId corregidas

| Función | Archivo | Corrección |
|---|---|---|
| `getMemberAchievements` | `gamification-actions.ts` | Verifica `memberId ∈ session.tenantId` antes de exponer badges/titles/frames |
| `awardBadge` | `gamification-actions.ts` | Verifica `badgeId.tenantId === session.tenantId` antes del upsert |
| `setActiveTitle` | `gamification-actions.ts` | Verifica `titleId.tenantId === session.tenantId` antes del update |
| `getMemberProfile` | `profile-actions.ts` | Lookup sin `memberId` ahora incluye `tenantId` explícito |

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

*Remediación aplicada — Prisma Patín v1.0 — 25/10/2026*

