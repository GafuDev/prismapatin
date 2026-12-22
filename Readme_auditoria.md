# Prisma Patín (`patinaje-app`) — README + Informe de auditoría

Documento en dos partes. **Parte I**: README de la app (solo lo verificado). **Parte II**: informe de auditoría para quien modifique la app (humano o IA). Plan de ejecución: `roadmap_despliegue.md`.

---

# PARTE I — README

## Descripción
Plataforma web multi-club (multi-tenant) para escuelas/clubes de patinaje: gestión de deportistas, misiones de entrenamiento con biblioteca de ejercicios, temporadas, gamificación (puntos, niveles, insignias, marcos de avatar), muro de logros, blog/noticias, enlaces externos con audiencias, asistencia, notificaciones push, panel de super administrador por club. UI en español (`lang="es"`).
Capturas: no hay capturas en el repositorio (solo `docs/phases/design.png`); no pude abrir la UI en un navegador.

## Características (verificadas en rutas/acciones existentes)
- Sitio público: `/`, `/blog`, `/clases`, `/contacto`, `/galeria`, `/info`, `/join`, `/nosotros`, `/legal/*`.
- Login (`/auth/login`), consentimiento de tutor (`/auth/consent`).
- Dashboard (`/dashboard/*`): perfil, miembros, misiones (jugador y gestión), entrenamiento (`/dashboard/training/*`: ejercicios, misiones, plantillas, revisión de pruebas, enlaces), ranking, temporadas, progreso, feed, blog, asistencia, ajustes (cuenta, club, banners, grupos, seguridad, suscripción).
- Super admin (`/super-admin/*`): clubes, métricas, nuevo club, branding/plan por club.
- API: `/api/health`, `/api/auth/[...nextauth]`, `/api/posts`, `/api/members/[id]/avatar`, `/api/push/(un)subscribe`, `/api/alerts`, `/api/sentry-tunnel`, `/api/webhooks/sports-app`, y `/uploads/[...path]` (sirve archivos subidos).
- PWA: `apps/web/public/sw.js`, `manifest.webmanifest`, notificaciones push (VAPID).

## Tecnologías (versiones reales)
| Componente | Versión / fuente |
|---|---|
| Node (local de la auditoría) | v22.18.0; npm 11.5.2 (`.nvmrc`: 20.18.0; `engines`: `>=20`) |
| Next.js | 15.5.29 (salida de `next build`); rango `^15.1.4` |
| React / React DOM | `^19.0.0` |
| TypeScript | `5.4.5` (fijo) |
| Prisma / `@prisma/client` / `@prisma/adapter-pg` | `^7.8.0` |
| PostgreSQL | imagen `postgres:16-alpine` (`docker-compose.prod.yml`) |
| next-auth | `^4.24.11` (JWT, 8 h: `packages/auth/src/config.ts:16`) |
| Tailwind CSS | `^4.3.0` |
| zod | `^4.6.7` |
| Tests | Vitest `^2.1.0`, Playwright `^1.65.0` |
| Otros | `bcryptjs`, `sharp`, `web-push`, `resend`, `@upstash/ratelimit`, `@upstash/redis`, `framer-motion`, `sweetalert2`, `@sentry/nextjs` (import dinámico opcional) |
| Gestor / bundler | npm workspaces (`apps/*`, `packages/*`) / webpack de Next |
| Persistencia | PostgreSQL vía Prisma; archivos en disco (`/uploads`) |
Tamaño: 462 archivos versionados (sin `.npm-cache`), ≈30 000 líneas TS/TSX (conteo aproximado, algunos archivos con `[]` en la ruta no se pudieron contar), 21 migraciones Prisma, 33 modelos, 64 archivos de test.

## Requisitos previos
Node ≥ 20 (recomendado 22 una vez alineado, ver AUD-016), npm ≥ 10, PostgreSQL 16 (o Docker), Git.

## Instalación (desarrollo)
```bash
npm ci                      # ejecuta postinstall: prisma generate
cp .env.example .env        # completar valores (ver tabla)
npm run db:deploy           # aplica migraciones a la BD indicada en DATABASE_URL
npm run dev                 # Next dev (workspace @repo/web)
```
Datos de ejemplo: `packages/db/prisma/seed-demo-user.ts`, `packages/db/scripts/seed-admin.ts` (⚠️ ver AUD-015), `scripts/seed-multi-club.ts`. Super admin: `packages/db/scripts/create-super-admin.ts` / `promote-super-admin.ts`. *No ejecuté ninguno de estos scripts.*

## Variables de entorno
Fuente: `apps/web/env.ts:19-39`, `.env`, `prod.env.example`, `docker-compose.prod.yml`. Los valores reales **no** deben versionarse (`.gitignore` ignora `.env`, `prod.env`, `staging.env`; verifiqué que no están en el historial de git).
| Variable | Req. | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | Cadena PostgreSQL |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Sí (compose) | Credenciales del contenedor `db` |
| `NEXTAUTH_SECRET` | Sí | ≥ 32 caracteres (`env.ts:21`); lo exige `packages/auth/src/config.ts:30` |
| `NEXTAUTH_URL` | Sí | URL pública; también define el origen CORS permitido |
| `AUTH_TRUST_HOST` | Prod tras proxy | Presente en `.env` |
| `ALLOWED_ORIGINS` | Opcional | Orígenes CORS extra, separados por coma |
| `ENCRYPTION_KEY` | Sí (webhooks) | 64 hex (`env.ts:28`); cifra secretos de API keys |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Para push | Claves Web Push |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recomendado | Rate limit distribuido; sin ellos hay fallback en memoria (`lib/rate-limit.ts:17-18`) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Para emails | Resend |
| `SENTRY_DSN` (+ `SENTRY_ORG`, `SENTRY_PROJECT`) | Opcional | Telemetría vía `/api/sentry-tunnel` |
| `SLACK_ALERT_WEBHOOK_URL`, `ALERT_EMAIL_TO` | Opcional | Alertas |
| `GUARDIAN_CONSENT_AGE` | Opcional (14) | Edad bajo la cual se exige tutor |
| `ALLOW_DEGRADED_PROD` | Opcional (false) | Permite arrancar prod sin servicios opcionales |
| `AVATAR_STORAGE` | Opcional (`local`) | `local` o `s3` (la rama S3 no fue verificada) |
| `UPLOADS_DIR` | Opcional | Ruta de uploads; en Docker: `/app/apps/web/public/uploads` |
| `PROD_DOMAIN`, `PROD_IMAGE` | Compose prod | Dominio (def. `prismapatin.cl`) e imagen (def. `ghcr.io/patinaje/patinaje-web:latest`) |
Faltan en `.env.example` pero existen en `prod.env.example` o `env.ts`: contrastar antes de desplegar (no auditado línea a línea).

## Scripts (raíz `package.json`)
`dev`, `build`, `start`, `lint`, `format`, `typecheck`, `db:generate`, `db:deploy` (`prisma migrate deploy`), `db:migrate` (`migrate dev`), `test:e2e` (Playwright), `backup:db` (PowerShell). Unit tests: `npm test -w @repo/web` (Vitest). Cobertura: `npm run test:coverage -w @repo/web`.

## Estructura
```
apps/web/               Next.js (app router)
  app/                  rutas: (public), auth, dashboard, super-admin, api, uploads
  app/actions/          Server Actions por dominio (members, missions, feed, links…)
  components/           UI por dominio (feed, missions, training, settings…)
  lib/                  auth-guard, permissions, rate-limit, avatar-storage, crypto, alerting…
  services/             lógica de dominio (gamification, webhooks…)
  public/               sw.js, icons, uploads/ (ignorado en git)
  __tests__/ e2e/       Vitest / Playwright
packages/db/            schema.prisma, 21 migraciones, seeds, scripts
packages/auth/          config next-auth (JWT, credenciales)
packages/exercise/      biblioteca de ejercicios (actions, queries, services, componentes)
packages/logger/        logger + withActionLogging
packages/types/         tipos compartidos
scripts/                backup/restore, setup-prod/staging, backfills
docs/ops, docs/api      guías de despliegue, alerting, restore, webhook
.github/workflows/      ci, deploy-staging, deploy-prod, db-backup
Dockerfile, apps/web/Dockerfile, docker-compose{,.staging,.prod}.yml, Caddyfile.{staging,prod}
```

## Arquitectura y flujo de datos
```mermaid
flowchart LR
  B[Navegador / PWA] -->|HTTPS| C[Caddy]
  C --> W[Next.js standalone :3000]
  W --> M[middleware: rate limit, CORS, CSP, auth guard]
  M --> RSC[Server Components / pages force-dynamic]
  M --> SA[Server Actions]
  M --> API[Route handlers /api/*]
  RSC --> P[(PostgreSQL via Prisma)]
  SA --> P
  SA -->|revalidatePath| RSC
  API --> P
  W --> FS[(disco: public/uploads)]
```
Flujo típico de mutación: componente cliente → Server Action (`app/actions/*` o `packages/exercise`) → comprueba sesión/rol/`tenantId` → Prisma → `revalidatePath` → el cliente suele llamar `router.refresh()`. Aislamiento por club mediante `tenantId` en casi todas las consultas.

## Guía de desarrollo y convenciones
- Un Server Action por operación, validación con zod, siempre filtrar por `session.user.tenantId`.
- Lógica pura de negocio en `services/` (ej. `packages/exercise/src/services`), auth y `revalidatePath` en la acción.
- Páginas del dashboard: dinámicas (`export const dynamic = "force-dynamic"` y el layout `app/dashboard/layout.tsx:25-26`).
- Estilo: ESLint (`eslint.config.mjs`) + Prettier (`.prettierrc`). Typecheck estricto: `npm run typecheck`.
- **Antes de tocar mutaciones lee "Regla de arquitectura" (Parte II).**

## Pruebas
`npm test -w @repo/web` → resultado en la auditoría: 63 archivos pasan, 1 omitido; 278 tests pasan, 3 omitidos. E2E (`apps/web/e2e/{auth,dashboard,missions}.spec.ts`) **no ejecutados** (requieren servidor + BD).

## Build y despliegue en VPS (paso a paso, tal como está definido en el repo)
Estado: el repo define Docker + Caddy + GitHub Actions; **hay tareas pendientes antes de usarlo** (volumen de uploads, migraciones, backups — ver roadmap F8).
1. VPS Ubuntu: revisar y ejecutar `scripts/setup-prod.sh` (instala Docker, ufw, fail2ban).
2. Crear `/opt/patinaje-prod/` con `docker-compose.prod.yml`, `Caddyfile.prod` y `prod.env` (copiar de `prod.env.example` y rellenar). El workflow comprueba que existan (`deploy-prod.yml`).
3. Secretos de GitHub: `PROD_SSH_HOST`, `PROD_SSH_USER`, `PROD_SSH_KEY`, opcional `PROD_SSH_PORT`; entorno `production`.
4. Ejecutar *Deploy Production* (workflow_dispatch), escribir `production`; marcar `run_migrations` en el primer despliegue o cuando haya migraciones (⚠️ AUD-008).
5. El workflow construye `apps/web/Dockerfile`, publica en GHCR, hace `pull`, `up -d`, espera 15 s y comprueba `/api/health`; si falla, intenta volver a la imagen previa.
6. Smoke tests: ver checklist post-despliegue del roadmap.
Staging análogo: `deploy-staging.yml`, `docker-compose.staging.yml`, `Caddyfile.staging` (no auditados en detalle).

## Solución de problemas
| Síntoma | Causa conocida |
|---|---|
| Avatar nuevo no se ve (hasta 1 h) | URL estable + `Cache-Control: immutable` (AUD-004) |
| Lista no cambia tras crear/borrar | Revisar `revalidatePath` del action y que el componente no copie props a `useState` (AUD-005) |
| App no arranca en prod por env | `apps/web/env.ts` valida variables (`validateProdEnv`); revisar logs `[env]` |
| `npm audit` falla en CI | AUD-003 |
| Build avisa de "Serializing big strings" | Aviso de webpack cache; no bloquea (AUD-028) |

## Contribución, licencia, mantenimiento
Flujo: rama → PR a `main`/`develop` (CI en `ci.yml`). **Licencia: no hay archivo `LICENSE`** (AUD-029). Contacto/mantenedor: no consta en el repo (`SECURITY.md` existe; no lo contrasté con esta auditoría).

---

# PARTE II — INFORME DE AUDITORÍA

## 1. Fecha, alcance, método, limitaciones
- **Fecha:** 2026-12-20. **Commit:** `6c987a6` ("feat(v2.2): avatar frames…"), árbol limpio antes y después (`git status --short` vacío; los comandos de build regeneran `.next/` que está ignorado).
- **Alcance:** monorepo completo. Lectura dirigida de: configs, Docker/Caddy/workflows, middleware y auth guard, rutas API, `uploads`, acciones del módulo de ejercicios y misiones, componentes de gestión (ejercicios, misiones, links, temporadas, miembros), schema Prisma (relaciones), service worker. **No leí línea a línea** los ~64 archivos de acciones/servicios restantes ni las 21 migraciones SQL ni los emails; los hallazgos de esas zonas pueden estar incompletos.
- **Método:** inspección estática + comandos de verificación (`npm run typecheck`, `npm run lint`, `npm audit`, `npm test -w @repo/web`, `npm run build`, `grep`/`Select-String`).
- **No verificado (y por qué):** comportamiento en navegador/UX real y Lighthouse (sin navegador ni BD en el entorno de auditoría); e2e Playwright (requiere servidor y BD); funcionamiento real de Docker/Caddy/GitHub Actions/VPS; rama `AVATAR_STORAGE=s3`; envío de emails/push; staging.
- **Modo:** solo lectura; únicos archivos creados: `roadmap_despliegue.md` y este documento.

## 2. Estado del desarrollo y zonas
**Sólido:** typecheck/lint/build/tests pasan; validación de env en runtime con zod (`env.ts`); aislamiento por `tenantId` en las acciones revisadas (ejercicios, avatar, members); webhook con API key + HMAC + límite de cuerpo + deduplicación (`app/api/webhooks/sports-app/route.ts:21-80`); protección anti path traversal básica en `/uploads`; procesamiento de imagen con `sharp`; cabeceras de seguridad en middleware; contenedor con usuario no root.
**Frágil:** gate de autenticación (solo `/dashboard` y `/api/posts`); estrategia de refresco de UI; despliegue/migraciones/backups sin probar; persistencia de uploads; dependencias.
**Plantilla / scaffolding:** `Dockerfile` raíz duplicado, `ROADMAP_V2` y README de 110 KB (documentación histórica por fases), seeds de demo. *Todo el código es lógica propia del producto; no detecté scaffolding sin personalizar de Next.js.* Hay muchos "HOTFIX vX.Y.Z" en historial y tests (`__tests__/hotfix-*.test.ts`), señal de evolución rápida.
**Completitud:** no encontré funcionalidades prometidas sin implementación en las rutas revisadas; solo un `TODO` (`apps/web/app/dashboard/page.tsx:225`). La ruta `/dashboard/exercises` es solo un redirect a `/dashboard/training/exercises` (`apps/web/app/dashboard/exercises/page.tsx`).

## 3. Ciclo de vida por entidad (Entidad × Operación)
Leyenda: ✅ correcto · ⚠️ parcial · ❌ roto · `?` no revisado a fondo. *"Plan" no existe como entidad de entrenamiento; asumo Misión (`Mission`) / Plantilla (`MissionTemplate`) — ver pregunta abierta.*

| Entidad | Crear | Listar/Leer | Editar | Eliminar | Persistir/Recargar | Evidencia |
|---|---|---|---|---|---|---|
| Ejercicio | ✅ valida duplicados (`DUPLICATE_NAME`) | ✅ `findExercisesForTenant` | ✅ | ✅ soft-delete (`isActive=false`) + respaldo en `MissionExercise.customName` | ✅ | `exercise-service.ts`, `exercise-actions.ts` |
| Ejercicio en misión (`MissionExercise`) | ✅ | ✅ | ✅ con rollback ante error | ✅ | ✅ | `MissionBuilder.tsx` |
| Misión | ✅ (con `DUPLICATE_NAME` y sobrescritura) | ✅ | ✅ | `?` | ✅ | `NewMissionForm.tsx:56-79` |
| Plantilla de misión | `?` | `?` | `?` | `?` | `?` | `template-actions.ts:88` (revalida `/dashboard/training`) |
| Deportista (`Member`) | ✅ | ✅ | `?` | ✅ bloquea login de `MEMBER` sin ficha activa + loguea error | ✅ | `member-actions.ts`, `packages/auth/src/config.ts` |
| Enlace externo | ✅ | ✅ | ✅ | ✅ | ✅ `router.refresh()` + resync con props | `LinksManager.tsx` |
| Temporada | ✅ | ✅ | ✅ | ✅ | ✅ `router.refresh()` + resync con props | `SeasonManager.tsx` |
| Avatar | ✅ | ✅ URL versionada (`?v=ts`) + ETag | ✅ | ✅ | ✅ (⚠️ en Docker sin volumen: se pierde hasta F8.1) | `avatar-storage.ts`, `uploads/[...path]/route.ts` |
| Club/Tenant (super admin) | ✅ | ✅ protegido con `requireSuperAdmin` + middleware | ✅ (action protegida) | `?` | ✅ | `super-admin/page.tsx`, `auth-guard.ts` |
Entidades no trazadas a fondo: Post/Feed, Banner, Grupo, Asistencia, Badge/Title/Frame, ApiKey/WebhookEvent, PushSubscription.

### Doble envío / doble clic
`ExerciseForm` usa `useTransition` pero **no deshabilita** el botón con `isPending` en lo que leí (líneas 79-92; no leí el JSX del botón completo) `[PROBABLE]`; `LinksManager`/`SeasonManager` usan `isPending` propio. No hay idempotencia en el servidor para crear ejercicios (sin índice único).

## 4. 🔴 Problema prioritario: la UI no se actualiza hasta recargar
**Resultado honesto:** *no pude reproducirlo* (sin BD ni navegador). Lo que sí está demostrado y lo que es probable:

**Causas confirmadas en código**
1. **Avatares (AUD-004) `[CONFIRMADO]`.** `saveAvatar` devuelve siempre la misma URL por miembro (`avatar-storage.ts:37`: `/uploads/avatars/${tenantId}/${memberId}.webp`) y la ruta `/uploads` responde `Cache-Control: public, max-age=3600, immutable` (`route.ts:42`). El navegador no vuelve a pedir el archivo (ni siquiera al recargar, por `immutable` en la mayoría de navegadores) durante 1 h. Tras subir una foto, `router.refresh()` re-renderiza pero la `<img src>` es idéntica → imagen vieja.

**Causas probables (AUD-005) `[PROBABLE]`** — mezcla de patrones:
2. **`revalidatePath` apunta a rutas equivocadas.** Ejercicios: `exercise-actions.ts:20-23` revalida `/dashboard/training` y `/dashboard/exercises`; la pantalla real es `/dashboard/training/exercises` (la otra solo redirige). Misiones: `mission-manage-actions.ts:77-78,202-321` revalida `/dashboard/missions/manage`, pero la gestión actual vive en `/dashboard/training/missions` y `/dashboard/training/missions/[id]`. Funciona hoy porque los componentes llaman manualmente a `router.refresh()`; cualquier componente que olvide esa llamada (o cualquier acción usada desde otra ruta) mostrará datos viejos.
3. **Estado duplicado (dos fuentes de verdad).** `LinksManager.tsx:42` y `SeasonManager.tsx:23` copian props a `useState` y nunca se resincronizan; si otra pestaña/usuario cambia datos, o si el servidor normaliza el objeto, la lista queda desfasada hasta recargar. (`MissionBuilder.tsx:142-144` sí resincroniza con `useEffect`, es el patrón correcto.)
4. **`router.push` seguido de `router.refresh()`** (`NewMissionForm.tsx:49-50,71-72,85-86`): el refresh se aplica a la ruta aún actual. Inocuo porque el destino es dinámico, pero indica falta de modelo mental claro.
5. **Mutaciones que dependen solo de `revalidatePath` en el servidor** (p. ej. `MembersList.tsx:52` llama `deleteMember` sin `router.refresh()`): funciona porque la acción revalida exactamente `/dashboard/members` (`member-actions.ts:251`), pero es frágil.

**Descartado con evidencia**
- *Caché de datos de Next:* las páginas del dashboard son `force-dynamic` (layout `app/dashboard/layout.tsx:25-26` con `revalidate = 0`) y `staleTimes.dynamic = 0` (`next.config.mjs:40-43`); no hay `unstable_cache`, SWR ni React Query en el código (`grep`).
- *Servidor/proxy:* `Caddyfile.prod` solo comprime y añade cabeceras; sin caché.
- *Service Worker:* `sw.js` no intercepta POST, `/api/*` ni peticiones RSC (`accept: text/x-component`); HTML es *network-first* (`sw.js:85-96`). No es la causa, aunque cachea HTML autenticado (AUD-014).
- *localStorage/`storage` entre pestañas:* no se usa para datos de negocio (no hay coincidencias de `BroadcastChannel` ni `storage` en componentes).

### Comparación de estrategias
| Opción | Pros | Contras | Esfuerzo | Encaje con el stack |
|---|---|---|---|---|
| A. Actualización local/optimista (`useOptimistic`) con rollback | Respuesta inmediata; ya parcialmente usada (`setLinks`) | Requiere rollback explícito; riesgo de divergencia | M | Alto (React 19) |
| B. Revalidación explícita centralizada (`revalidatePath/Tag` desde un helper) | Una sola fuente de rutas; compatible con Server Actions | Exige mantener el mapa de rutas | S–M | **Muy alto** (recomendada) |
| C. Capa única de datos cliente (SWR/React Query) | Cache + invalidación declarativa | Segunda fuente de verdad junto a RSC; dependencia nueva | L | Bajo/medio |
| D. Sincronización entre pestañas (`BroadcastChannel`/`storage`) | Multi-pestaña | Complejidad; el caso de uso es poco frecuente | M | Solo si se pide |
| E. Tiempo real (SSE/WS/polling) | Datos vivos entre usuarios | Infra y costo; no justificado hoy (VPS único, pocos usuarios/tenant) | L–XL | No recomendado ahora; si hace falta, polling con `visibilitychange` en feed/ranking |

**Recomendación mínima:** B (+ A solo en listas interactivas) + versionar URLs de avatar. **No** añadir C ni E.

### Regla de arquitectura (para toda mutación futura)
> **Toda mutación es una Server Action que (1) valida con zod, (2) autoriza por rol y `tenantId`, (3) escribe, (4) llama al helper central de revalidación del dominio (nunca `revalidatePath` suelto con strings) y (5) devuelve el registro resultante o un código de error tipificado. El cliente nunca copia props a `useState` salvo para estado efímero de formulario: usa la prop como verdad, `useOptimistic` para inmediatez y revierte ante `success:false`. Todo archivo en `app/actions/*` que haga `create/update/delete` debe importar el helper de revalidación (verificado por un script de CI). Los recursos con URL estable (avatares, logos) se versionan en la URL o usan `no-cache`+ETag.**

Criterio de aceptación: ver Fase 4 del roadmap (spec E2E "crear ejercicio → aparece sin recargar").

## 5. Registro de hallazgos
Formato: **ID · Categoría · Sev · Esf. · Certeza** → evidencia → impacto → recomendación → fase.

### Seguridad
**AUD-001 · Seguridad · 🔴 · M · [CONFIRMADO]** — `/super-admin` sin autenticación.
`apps/web/lib/auth-guard.ts:20`: `const PROTECTED_PREFIXES = ["/dashboard", "/api/posts"] as const;` · `apps/web/app/super-admin/page.tsx:8-16`: `export default async function SuperAdminTenantsPage() { const tenants = await prisma.tenant.findMany({ include: { _count … } }) …` sin sesión; `layout.tsx:1` es `"use client"`; `metrics/page.tsx`, `tenants/new/page.tsx`, `tenants/[id]/page.tsx` sin comprobación (grep `isSuperAdmin` fuera de `app/super-admin`: solo actions y dashboard). Las *actions* sí verifican (`super-admin-actions.ts:48-50`, `:78`, `:103`, `:162`).
Impacto: cualquiera (sin login) lista todos los clubes, conteos de usuarios/miembros y métricas globales, y ve el formulario de edición de cualquier club (los datos de `tenants/[id]` incluyen email y teléfono de contacto). No lo ejecuté contra un servidor; la conclusión se basa en el código (el middleware no cubre el prefijo y las páginas no validan). Recomendación: F1 · 1.1.

**AUD-003 · Dependencias · 🟠 · L · [CONFIRMADO]** — `npm audit`: 28 vulnerabilidades (5 críticas, 7 altas, 16 moderadas) en total; `npm audit --omit=dev`: 14 (1 crítica `cross-spawn 7.0.0–7.1.0`, 7 altas, 6 moderadas). Ejemplos: `ws` (DoS), `postcss` dentro de `next` (XSS/lectura de archivos, "fix available via npm audit fix --force → next@16.5.3, breaking"), `tinypool` (RCE, dependencia de vitest, solo dev). `ci.yml` ejecuta `npm audit --audit-level=high --omit=dev` ⇒ el job `security` fallaría. Recomendación: F2 · 2.1.

**AUD-007 · Seguridad · 🟠 · S · [CONFIRMADO]** — `/api/alerts` sin autenticación ni rate limit propio.
`apps/web/app/api/alerts/route.ts:18-25`: `POST … const json = await req.json(); … await sendAlert(parsed.data)`; no está en `PROTECTED_PREFIXES`; `handleRateLimits` (`middleware.ts:60-82`) solo limita auth, webhooks y feed; `isAllowedOrigin` acepta peticiones sin cabecera `Origin` (`middleware.ts:177`). Impacto: spam a Slack/email de alertas (hasta 2000 chars por mensaje). → F1 · 1.2.

**AUD-012 · Seguridad · 🟡 · M · [CONFIRMADO]** — CSP permisiva: `middleware.ts:229`: `"script-src 'self' 'unsafe-inline' 'unsafe-eval'"`; `:233`: `connect-src 'self' http://localhost:3000 http://127.0.0.1:3000`. Reduce la protección contra XSS (no encontré `innerHTML`; único `dangerouslySetInnerHTML` en `app/layout.tsx:66` con variables de marca por tenant `brandVars` — **verificar que esos colores se validan** `[NO VERIFICADO]`). → F7 · 7.2.

**AUD-013 · Privacidad · 🟡 · S · [PROBABLE]** — `/uploads/**` sirve avatares sin autenticación (`uploads/[...path]/route.ts:16-47`; `/uploads` no está protegido por el guard). La ruta contiene `tenantId` y `memberId` (cuid, no adivinables) pero la URL queda en `avatarUrl`, visible para quien tenga acceso a feed/ranking. Hay módulo de consentimiento para menores (migración `add_coppa_fields`). Decisión del dueño.

**AUD-014 · Seguridad · 🟡 · M · [CONFIRMADO]** — `sw.js:85-91` guarda en caché cualquier HTML 200 (`cache.put`) incluidas páginas `/dashboard/*` y no hay purga al cerrar sesión; en un equipo compartido, el modo offline mostraría datos del usuario anterior. → F5 · 5.4.

**AUD-015 · Seguridad · 🟡 · S · [CONFIRMADO]** — Credenciales fijas en seeds: `packages/db/scripts/seed-admin.ts:8` `hash("prisma1234", 10)`, `:41` imprime la contraseña; `seed-demo-user.ts:233-237` imprime email y password. Riesgo si se ejecuta en producción. → F1 · 1.4.

**AUD-023 · Seguridad · 🟢 · S · [CONFIRMADO]** — `/api/health` devuelve el mensaje de la excepción: `route.ts:30-32` `{ error: (error as Error).message, status: "error", database: "error" }`. → F1 · 1.3.

**AUD-024 · Seguridad · 🟢 · S · [CONFIRMADO]** — Cabeceras duplicadas/incoherentes: `middleware.ts:146` `Referrer-Policy: no-referrer` vs `Caddyfile.prod` `strict-origin-when-cross-origin`; HSTS en ambos. → F7 · 7.3.

*Superficie y estado de seguridad (sin hallazgo):* sin secretos en el código ni en el historial de git (`git log --all -- .env prod.env staging.env` vacío; `.env`, `prod.env`, `staging.env` existen en el árbol de trabajo pero están ignorados); cookies de sesión configuradas en `packages/auth/src/config.ts:215-220` (no verifiqué flags `HttpOnly/Secure/SameSite` línea a línea `[NO VERIFICADO]`); CSRF: Server Actions de Next verifican origen; webhook con HMAC y comparación segura (`safeCompare`).

### Datos / Estado
**AUD-002 · Despliegue/Datos · 🔴 · S · [CONFIRMADO]** — Uploads sin volumen persistente. `apps/web/Dockerfile:68`: `ENV UPLOADS_DIR=/app/apps/web/public/uploads`; `docker-compose.prod.yml`: el servicio `web` no declara `volumes` (solo `db` `:20` y `proxy` `:75`; volúmenes de nivel superior `:94`: `postgres_prod_data`, `caddy_*`). Cada `docker compose up` con imagen nueva recrea el contenedor y borra avatares/logos mientras `Member.avatarUrl` sigue apuntando a ellos (enlaces rotos). → F8 · 8.1. *(Logos de club: no verifiqué dónde se guardan.)*

**AUD-004 · Datos/Estado · 🟠 · S · [CONFIRMADO]** — Avatar con URL estable + `immutable` (ver §4).

**AUD-005 · Datos/Estado · 🟠 · M · [PROBABLE]** — Patrón de refresco inconsistente (ver §4). Evidencia: `exercise-actions.ts:21-22`, `mission-manage-actions.ts:77-78`, `LinksManager.tsx:42`, `SeasonManager.tsx:23`, `NewMissionForm.tsx:71-72`.

**AUD-006 · Datos · 🟠 · M · [CONFIRMADO]** (efecto en UI: `[PROBABLE]`) — Borrar ejercicio usado en misiones: `exercise-actions.ts:92` `await prisma.exercise.delete({ where: { id: exerciseId } })`; `schema.prisma:616,625`: `exerciseId String?` … `onDelete: SetNull`; `customName` solo se rellena para ejercicios ad-hoc. Las filas quedan sin nombre ni ejercicio; no se avisa del uso antes de confirmar (`ExerciseManager.tsx:64-73`). → F3 · 3.1.

**AUD-010 · Bug · 🟡 · S · [CONFIRMADO]** — `MissionBuilder.tsx:187-189`: `startTransition(async () => { await reorderMissionExercisesAction(...) })` ignora el resultado; `:194,201,208` igual para `sets/reps/rest` tras actualizar el estado local de forma optimista sin rollback. Si el servidor rechaza, la UI muestra valores que no están en BD hasta recargar. → F3 · 3.4.

**AUD-011 · Bug · 🟡 · S · [CONFIRMADO]** — Sin control de duplicados de ejercicio: `exercise-service.ts:13-31` crea directamente; `schema.prisma:591-611` sin `@@unique`. Las misiones sí lo controlan (`DUPLICATE_NAME`). → F3 · 3.2.

**AUD-021 · Datos · 🟡 · M · [PROBABLE]** — `member-actions.ts:250` borra solo `Member`; `schema.prisma:183` `user … onDelete: SetNull`: el `User` permanece (puede iniciar sesión sin ficha; no verifiqué qué hace `authorize` en ese caso). `:253` `catch { return … INTERNAL_SERVER_ERROR }` oculta la causa. → F3 · 3.3.

### Despliegue
**AUD-008 · Despliegue · 🟠 · M · [PROBABLE]** — `deploy-prod.yml:138-141`: `npx prisma migrate deploy --schema=…` dentro de la imagen `runner` (salida *standalone*, `apps/web/Dockerfile:52-62`); no verifiqué que esa imagen contenga el CLI de Prisma ni que `prisma.config` esté disponible; `run_migrations` es `false` por defecto (`:12-16`). Riesgo: despliegue de código con esquema desactualizado o paso de migración que falla. → F8 · 8.2.

**AUD-009 · Despliegue · 🟠 · L · [PROBABLE]** — `db-backup.yml:30-40` ejecuta `scripts/backup-db.sh` en un runner de GitHub con el secreto `DATABASE_URL`; en `docker-compose.prod.yml` el servicio `db` no publica puertos (solo `proxy` expone 80/443). Si `DATABASE_URL` apunta a ese Postgres, el runner no podrá conectarse. Además los uploads no están en el alcance del backup. Existe documentación `docs/ops/RESTORE_DRILL.md` (no ejecutada). → F8 · 8.3.

**AUD-016 · Despliegue · 🟡 · S · [CONFIRMADO]** — Dos Dockerfiles divergentes y versiones de Node mezcladas: `Dockerfile:2,20,36` `node:22-alpine`, `:56` `#COPY … /app/apps/web/public ./public` (comentado ⇒ sin `public`, sin `sw.js`/iconos); `apps/web/Dockerfile:41` `node:20-alpine` (copia `public`, `:60-62`) — es el que usa `deploy-prod.yml`; `.nvmrc` 20.18.0; `ci.yml:10` `"20"`; local v22.18.0. → F2 · 2.2, F8 · 8.4.

**AUD-022 · Despliegue · 🟡 · M · [PROBABLE]** — `deploy-prod.yml` solo es `workflow_dispatch` y construye/publica sin exigir CI verde. → F2 · 2.3.

### Mantenibilidad / Docs
**AUD-017 · Mantenibilidad · 🟡 · S · [CONFIRMADO]** — Archivos que no deben versionarse: 14 archivos de `.npm-cache/` (`git ls-files`), 5 `tsconfig.tsbuildinfo`; `ROADMAP_V2` sin extensión (15 KB); `README.md` de 110 141 bytes. → F6 · 6.1/6.5.

**AUD-018 · Pruebas · 🟡 · L · [CONFIRMADO / e2e NO VERIFICADO]** — Tests unitarios (278) en gran parte con mocks; no hay test que verifique "mutar → UI actualizada". Specs e2e existen (3) pero CI no los ejecuta (`ci.yml` sin `playwright`). Cobertura no medida en esta auditoría. → F6 · 6.2.

**AUD-025 · Mantenibilidad · 🟢 · S · [CONFIRMADO]** — `ServiceWorkerRegister.tsx:13` y `env.ts:117` `console.log`; `dashboard/page.tsx:225` `// TODO(V3.0): auditar pero no tocarlo en este hotfix`. Sin `@ts-ignore`/`any` explícitos en el código de app (grep). → F6 · 6.3.

**AUD-027 · Dependencias · 🟢 · S · [CONFIRMADO]** — `packages/db/package.json`: `"@prisma/config": "^6.19.3"` (raíz y web usan `^7.8.0`), `dotenv ^16.6.1` vs raíz `^17.4.2`; `typescript` fijo `5.4.5` mientras el resto usa caret. → F2 · 2.4.

**AUD-029 · Documentación · 🟢 · S · [CONFIRMADO]** — No hay `LICENSE` en la raíz. → F6 · 6.4.

### UX / Accesibilidad
**AUD-019 · UX · 🟡 · S · [CONFIRMADO]** — Solo existen `app/error.tsx` y `app/global-error.tsx`; no hay `loading.tsx` ni `not-found.tsx` en `app/` (búsqueda por nombre). → F5 · 5.1.
**AUD-020 · Accesibilidad · 🟡 · M · [CONFIRMADO]** — `ExerciseForm.tsx:107` `<label …>Nombre</label>` sin `htmlFor` (patrón repetido en los demás campos); `prefers-reduced-motion`/`useReducedMotion`: 1 coincidencia en `app` y `components`; confirmaciones destructivas con SweetAlert sin deshacer. Contraste y foco no medidos `[NO VERIFICADO]`. → F5 · 5.2/5.5.
**AUD-026 · UX · 🟢 · S · [CONFIRMADO]** — Errores crudos al usuario: `ExerciseManager.tsx:81` `text: result.error` (p. ej. `NOT_FOUND`); `ExerciseForm.tsx:55`. → F5 · 5.3.

### Rendimiento
**AUD-028 · Rendimiento · 🟢 · M · [NO VERIFICADO]** — Sin Lighthouse. Cifras del build: First Load JS compartido 103 kB; `/dashboard/members` 37.3 kB (204 kB First Load); middleware 85.5 kB; aviso webpack "Serializing big strings (212kiB)". Imágenes: `images.formats` avif/webp y `minimumCacheTTL: 60`. Todas las páginas del dashboard son dinámicas por diseño. → F7 · 7.1.

## 6. Deuda técnica priorizada
| Deuda | Tipo | Costo de no pagarla |
|---|---|---|
| Doble mecanismo de refresco (`revalidatePath` literal + `router.refresh()` manual) | Accidental | Cada pantalla nueva reintroduce el bug "no se ve hasta recargar" |
| Dos Dockerfiles/versiones de Node | Accidental | Despliegues distintos al CI; avatares/PWA rotos si se usa el raíz |
| Documentación por hotfix (README 110 KB, `ROADMAP_V2`) | Deliberada (historial) | Onboarding lento; riesgo de instrucciones obsoletas |
| Auth gate por prefijos en middleware | Accidental | Nuevas rutas quedan públicas por defecto (como `/super-admin`) → invertir a "denegar por defecto" |
| Dependencias sin actualizar | Accidental | CI roto, vulnerabilidades explotables |
| Almacenamiento local de uploads | Deliberada | Pérdida de archivos, escalado imposible |
| Tests con mocks sin e2e en CI | Accidental | Regresiones de integración (refresco, auth) no detectadas |

## 7. Resultados de los comandos ejecutados
| Comando | Resultado |
|---|---|
| `npm run typecheck` (6 workspaces) | exit 0, sin errores |
| `npm run lint` (`eslint .`) | exit 0, sin salida |
| `npm test -w @repo/web` | 63 archivos OK, 1 omitido; 278 tests OK, 3 omitidos; 11 s. Avisos de React (`layoutId`, `initial`) en `settings-tabs.test.ts` |
| `npm run build` | Éxito (Next 15.5.29). Aviso `[webpack.cache.PackFileCacheStrategy] Serializing big strings (212kiB)`. `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` estáticos; resto dinámico (ƒ). First Load JS compartido 103 kB |
| `npm audit` | exit 1: 28 vulnerabilidades (16 moderadas, 7 altas, 5 críticas) |
| `npm audit --omit=dev` | 14 vulnerabilidades (6 moderadas, 7 altas, 1 crítica) |
| `npm run test:e2e` | **No ejecutado** (requiere servidor y BD) |
| Lighthouse | **No ejecutado** |
| Instalación limpia (`npm ci`) | **No ejecutada** (no se alteró `node_modules`) |

## 8. Guía para futuras IAs y colaboradores
**Invariantes que no deben romperse**
1. Toda consulta/mutación de datos de club filtra por `session.user.tenantId`.
2. Toda acción comprueba sesión y rol antes de escribir (`COACH/ADMIN/OWNER` según caso; `isSuperAdmin` solo para panel global).
3. `/api/auth/*` queda fuera del guard (evita bucles de login) — `auth-guard.ts:43`.
4. Las páginas de `/dashboard` son dinámicas; no añadir `force-static` ni `unstable_cache` sin una estrategia de invalidación.
5. `apps/web/Dockerfile` copia `public/` y fija `UPLOADS_DIR`; no usar el Dockerfile raíz.
6. El esquema se cambia **solo** con una migración nueva en `packages/db/prisma/migrations/` y `prisma migrate deploy`; nunca editar migraciones aplicadas.

**Patrones a seguir:** `services/` puros + acción fina (`packages/exercise/src`); `withActionLogging` en acciones; zod en el borde; `MissionBuilder.tsx:142-144` (resync de props con `useEffect`); helper central de revalidación (por crear, Fase 4).

**Anti-patrones detectados:** `useState(initialProp)` sin resync (`LinksManager`, `SeasonManager`); `router.push` + `router.refresh()`; `revalidatePath` con rutas heredadas; `startTransition` sin comprobar `success`; `catch {}` que oculta el error (`member-actions.ts:253`); mostrar códigos de error al usuario; añadir rutas privadas fuera de `PROTECTED_PREFIXES`.

**Archivos delicados (leer antes de tocar):** `apps/web/middleware.ts`, `apps/web/lib/auth-guard.ts`, `packages/auth/src/config.ts`, `apps/web/env.ts` (valida y puede impedir arrancar), `apps/web/public/sw.js` (subir `CACHE_VERSION` al cambiarlo), `packages/db/prisma/schema.prisma` y migraciones, `apps/web/app/uploads/[...path]/route.ts`, `.github/workflows/deploy-prod.yml`, `docker-compose.prod.yml`, `apps/web/Dockerfile`.

**Cómo verificar que un cambio no rompe nada**
```bash
npm run typecheck && npm run lint && npm test -w @repo/web && npm run build
npm audit --omit=dev --audit-level=high
npm run test:e2e   # tras Fase 6
```
Manual mínimo: login, crear/editar/borrar un ejercicio y ver el cambio sin recargar, subir avatar, `/api/health`, `/super-admin` sin sesión.

**No tocar sin entender antes:** lógica de gamificación/puntos (`apps/web/services/gamification/*`, no auditada), webhook `sports-app` y cifrado (`lib/crypto.ts`), flujo COPPA/consentimiento, migraciones existentes.

## 9. Preguntas abiertas
1. ¿Qué pantallas concretas muestran el síntoma? (ver roadmap, Decisiones #1.)
2. ¿"Plan" = Misión/Plantilla o un concepto no implementado?
3. ¿Qué hace `authorize` de next-auth con un `User` sin `Member`? (no verificado.)
4. ¿Dónde se guardan los logos de club y qué hace `AVATAR_STORAGE=s3`?
5. ¿Los valores de color de marca por tenant (`app/layout.tsx:66`) se sanean antes de inyectarse en `<style>`?
6. ¿A qué BD apunta el secreto `DATABASE_URL` del workflow de backup?

## 10. Glosario
**Tenant**: club (organización aislada por `tenantId`). **Miembro/Deportista (`Member`)**: ficha deportiva, puede tener `User` asociado. **Misión**: tarea/entrenamiento con XP, ejercicios y posible prueba. **Plantilla**: misión predefinida reutilizable. **XP/Puntos/Nivel/Marco**: gamificación. **Super admin**: usuario con `isSuperAdmin` que administra clubes. **COPPA/consentimiento**: flujo de tutor para menores (`GUARDIAN_CONSENT_AGE`).

## 11. Verificación final (Fase 4 del encargo)
- [x] Hallazgos con ID, severidad, esfuerzo, certeza y evidencia (ruta:línea) — AUD-001…AUD-029 (resumen de conteo: 🔴 2 · 🟠 7 · 🟡 13 · 🟢 7).
- [x] Rutas y líneas citadas reabiertas y comprobadas en una pasada final (p. ej. `auth-guard.ts:20`, `middleware.ts:146/229/233`, `uploads/route.ts:42`, `avatar-storage.ts:37`, `sw.js:85/91`, `exercise-actions.ts:92`, `schema.prisma:183/625`, `deploy-prod.yml:138-141`, `apps/web/Dockerfile:41/68`, `Dockerfile:56`). Algunos rangos de línea de bloques (p. ej. `mission-manage-actions.ts:202-321`, `MissionBuilder.tsx:178-211`) se comprobaron por muestreo.
- [x] Todo hallazgo 🔴/🟠 está cubierto por una fase del roadmap (001→F1, 002→F8, 003→F2, 004→F4, 005→F4, 006→F3, 007→F1, 008→F8, 009→F8). Los 🟡/🟢 AUD-013 queda como decisión del dueño; el resto tiene tarea.
- [x] Roadmap con 9 fases, sin dependencias circulares.
- [x] El problema "no se ve hasta recargar": causa raíz confirmada (avatar) y probable (patrón de refresco), solución y criterio de aceptación; reproducción manual obligatoria en F4.0.
- [x] No se modificó ningún archivo salvo la creación de estos dos documentos (`git status` limpio de cambios en archivos rastreados; `.next/` y `node_modules` son artefactos ignorados regenerados por build/test).

