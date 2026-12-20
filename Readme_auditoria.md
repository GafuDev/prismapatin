# Prisma PatÃ­n (`patinaje-app`) â€” README + Informe de auditorÃ­a

Documento en dos partes. **Parte I**: README de la app (solo lo verificado). **Parte II**: informe de auditorÃ­a para quien modifique la app (humano o IA). Plan de ejecuciÃ³n: `roadmap_despliegue.md`.

---

# PARTE I â€” README

## DescripciÃ³n
Plataforma web multi-club (multi-tenant) para escuelas/clubes de patinaje: gestiÃ³n de deportistas, misiones de entrenamiento con biblioteca de ejercicios, temporadas, gamificaciÃ³n (puntos, niveles, insignias, marcos de avatar), muro de logros, blog/noticias, enlaces externos con audiencias, asistencia, notificaciones push, panel de super administrador por club. UI en espaÃ±ol (`lang="es"`).
Capturas: no hay capturas en el repositorio (solo `docs/phases/design.png`); no pude abrir la UI en un navegador.

## CaracterÃ­sticas (verificadas en rutas/acciones existentes)
- Sitio pÃºblico: `/`, `/blog`, `/clases`, `/contacto`, `/galeria`, `/info`, `/join`, `/nosotros`, `/legal/*`.
- Login (`/auth/login`), consentimiento de tutor (`/auth/consent`).
- Dashboard (`/dashboard/*`): perfil, miembros, misiones (jugador y gestiÃ³n), entrenamiento (`/dashboard/training/*`: ejercicios, misiones, plantillas, revisiÃ³n de pruebas, enlaces), ranking, temporadas, progreso, feed, blog, asistencia, ajustes (cuenta, club, banners, grupos, seguridad, suscripciÃ³n).
- Super admin (`/super-admin/*`): clubes, mÃ©tricas, nuevo club, branding/plan por club.
- API: `/api/health`, `/api/auth/[...nextauth]`, `/api/posts`, `/api/members/[id]/avatar`, `/api/push/(un)subscribe`, `/api/alerts`, `/api/sentry-tunnel`, `/api/webhooks/sports-app`, y `/uploads/[...path]` (sirve archivos subidos).
- PWA: `apps/web/public/sw.js`, `manifest.webmanifest`, notificaciones push (VAPID).

## TecnologÃ­as (versiones reales)
| Componente | VersiÃ³n / fuente |
|---|---|
| Node (local de la auditorÃ­a) | v22.18.0; npm 11.5.2 (`.nvmrc`: 20.18.0; `engines`: `>=20`) |
| Next.js | 15.5.29 (salida de `next build`); rango `^15.1.4` |
| React / React DOM | `^19.0.0` |
| TypeScript | `5.4.5` (fijo) |
| Prisma / `@prisma/client` / `@prisma/adapter-pg` | `^7.8.0` |
| PostgreSQL | imagen `postgres:16-alpine` (`docker-compose.prod.yml`) |
| next-auth | `^4.24.11` (JWT, 8 h: `packages/auth/src/config.ts:16`) |
| Tailwind CSS | `^4.3.0` |
| zod | `^4.6.7` |
| Tests | Vitest `^2.1.0`, Playwright `^1.65.0` |
| Otros | `bcryptjs`, `sharp`, `web-push`, `resend`, `@upstash/ratelimit`, `@upstash/redis`, `framer-motion`, `sweetalert2`, `@sentry/nextjs` (import dinÃ¡mico opcional) |
| Gestor / bundler | npm workspaces (`apps/*`, `packages/*`) / webpack de Next |
| Persistencia | PostgreSQL vÃ­a Prisma; archivos en disco (`/uploads`) |
TamaÃ±o: 462 archivos versionados (sin `.npm-cache`), â‰ˆ30 000 lÃ­neas TS/TSX (conteo aproximado, algunos archivos con `[]` en la ruta no se pudieron contar), 21 migraciones Prisma, 33 modelos, 64 archivos de test.

## Requisitos previos
Node â‰¥ 20 (recomendado 22 una vez alineado, ver AUD-016), npm â‰¥ 10, PostgreSQL 16 (o Docker), Git.

## InstalaciÃ³n (desarrollo)
```bash
npm ci                      # ejecuta postinstall: prisma generate
cp .env.example .env        # completar valores (ver tabla)
npm run db:deploy           # aplica migraciones a la BD indicada en DATABASE_URL
npm run dev                 # Next dev (workspace @repo/web)
```
Datos de ejemplo: `packages/db/prisma/seed-demo-user.ts`, `packages/db/scripts/seed-admin.ts` (âš ï¸ ver AUD-015), `scripts/seed-multi-club.ts`. Super admin: `packages/db/scripts/create-super-admin.ts` / `promote-super-admin.ts`. *No ejecutÃ© ninguno de estos scripts.*

## Variables de entorno
Fuente: `apps/web/env.ts:19-39`, `.env`, `prod.env.example`, `docker-compose.prod.yml`. Los valores reales **no** deben versionarse (`.gitignore` ignora `.env`, `prod.env`, `staging.env`; verifiquÃ© que no estÃ¡n en el historial de git).
| Variable | Req. | DescripciÃ³n |
|---|---|---|
| `DATABASE_URL` | SÃ­ | Cadena PostgreSQL |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | SÃ­ (compose) | Credenciales del contenedor `db` |
| `NEXTAUTH_SECRET` | SÃ­ | â‰¥ 32 caracteres (`env.ts:21`); lo exige `packages/auth/src/config.ts:30` |
| `NEXTAUTH_URL` | SÃ­ | URL pÃºblica; tambiÃ©n define el origen CORS permitido |
| `AUTH_TRUST_HOST` | Prod tras proxy | Presente en `.env` |
| `ALLOWED_ORIGINS` | Opcional | OrÃ­genes CORS extra, separados por coma |
| `ENCRYPTION_KEY` | SÃ­ (webhooks) | 64 hex (`env.ts:28`); cifra secretos de API keys |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Para push | Claves Web Push |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recomendado | Rate limit distribuido; sin ellos hay fallback en memoria (`lib/rate-limit.ts:17-18`) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Para emails | Resend |
| `SENTRY_DSN` (+ `SENTRY_ORG`, `SENTRY_PROJECT`) | Opcional | TelemetrÃ­a vÃ­a `/api/sentry-tunnel` |
| `SLACK_ALERT_WEBHOOK_URL`, `ALERT_EMAIL_TO` | Opcional | Alertas |
| `GUARDIAN_CONSENT_AGE` | Opcional (14) | Edad bajo la cual se exige tutor |
| `ALLOW_DEGRADED_PROD` | Opcional (false) | Permite arrancar prod sin servicios opcionales |
| `AVATAR_STORAGE` | Opcional (`local`) | `local` o `s3` (la rama S3 no fue verificada) |
| `UPLOADS_DIR` | Opcional | Ruta de uploads; en Docker: `/app/apps/web/public/uploads` |
| `PROD_DOMAIN`, `PROD_IMAGE` | Compose prod | Dominio (def. `prismapatin.cl`) e imagen (def. `ghcr.io/patinaje/patinaje-web:latest`) |
Faltan en `.env.example` pero existen en `prod.env.example` o `env.ts`: contrastar antes de desplegar (no auditado lÃ­nea a lÃ­nea).

## Scripts (raÃ­z `package.json`)
`dev`, `build`, `start`, `lint`, `format`, `typecheck`, `db:generate`, `db:deploy` (`prisma migrate deploy`), `db:migrate` (`migrate dev`), `test:e2e` (Playwright), `backup:db` (PowerShell). Unit tests: `npm test -w @repo/web` (Vitest). Cobertura: `npm run test:coverage -w @repo/web`.

## Estructura
```
apps/web/               Next.js (app router)
  app/                  rutas: (public), auth, dashboard, super-admin, api, uploads
  app/actions/          Server Actions por dominio (members, missions, feed, linksâ€¦)
  components/           UI por dominio (feed, missions, training, settingsâ€¦)
  lib/                  auth-guard, permissions, rate-limit, avatar-storage, crypto, alertingâ€¦
  services/             lÃ³gica de dominio (gamification, webhooksâ€¦)
  public/               sw.js, icons, uploads/ (ignorado en git)
  __tests__/ e2e/       Vitest / Playwright
packages/db/            schema.prisma, 21 migraciones, seeds, scripts
packages/auth/          config next-auth (JWT, credenciales)
packages/exercise/      biblioteca de ejercicios (actions, queries, services, componentes)
packages/logger/        logger + withActionLogging
packages/types/         tipos compartidos
scripts/                backup/restore, setup-prod/staging, backfills
docs/ops, docs/api      guÃ­as de despliegue, alerting, restore, webhook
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
Flujo tÃ­pico de mutaciÃ³n: componente cliente â†’ Server Action (`app/actions/*` o `packages/exercise`) â†’ comprueba sesiÃ³n/rol/`tenantId` â†’ Prisma â†’ `revalidatePath` â†’ el cliente suele llamar `router.refresh()`. Aislamiento por club mediante `tenantId` en casi todas las consultas.

## GuÃ­a de desarrollo y convenciones
- Un Server Action por operaciÃ³n, validaciÃ³n con zod, siempre filtrar por `session.user.tenantId`.
- LÃ³gica pura de negocio en `services/` (ej. `packages/exercise/src/services`), auth y `revalidatePath` en la acciÃ³n.
- PÃ¡ginas del dashboard: dinÃ¡micas (`export const dynamic = "force-dynamic"` y el layout `app/dashboard/layout.tsx:25-26`).
- Estilo: ESLint (`eslint.config.mjs`) + Prettier (`.prettierrc`). Typecheck estricto: `npm run typecheck`.
- **Antes de tocar mutaciones lee "Regla de arquitectura" (Parte II).**

## Pruebas
`npm test -w @repo/web` â†’ resultado en la auditorÃ­a: 63 archivos pasan, 1 omitido; 278 tests pasan, 3 omitidos. E2E (`apps/web/e2e/{auth,dashboard,missions}.spec.ts`) **no ejecutados** (requieren servidor + BD).

## Build y despliegue en VPS (paso a paso, tal como estÃ¡ definido en el repo)
Estado: el repo define Docker + Caddy + GitHub Actions; **hay tareas pendientes antes de usarlo** (volumen de uploads, migraciones, backups â€” ver roadmap F8).
1. VPS Ubuntu: revisar y ejecutar `scripts/setup-prod.sh` (instala Docker, ufw, fail2ban).
2. Crear `/opt/patinaje-prod/` con `docker-compose.prod.yml`, `Caddyfile.prod` y `prod.env` (copiar de `prod.env.example` y rellenar). El workflow comprueba que existan (`deploy-prod.yml`).
3. Secretos de GitHub: `PROD_SSH_HOST`, `PROD_SSH_USER`, `PROD_SSH_KEY`, opcional `PROD_SSH_PORT`; entorno `production`.
4. Ejecutar *Deploy Production* (workflow_dispatch), escribir `production`; marcar `run_migrations` en el primer despliegue o cuando haya migraciones (âš ï¸ AUD-008).
5. El workflow construye `apps/web/Dockerfile`, publica en GHCR, hace `pull`, `up -d`, espera 15 s y comprueba `/api/health`; si falla, intenta volver a la imagen previa.
6. Smoke tests: ver checklist post-despliegue del roadmap.
Staging anÃ¡logo: `deploy-staging.yml`, `docker-compose.staging.yml`, `Caddyfile.staging` (no auditados en detalle).

## SoluciÃ³n de problemas
| SÃ­ntoma | Causa conocida |
|---|---|
| Avatar nuevo no se ve (hasta 1 h) | URL estable + `Cache-Control: immutable` (AUD-004) |
| Lista no cambia tras crear/borrar | Revisar `revalidatePath` del action y que el componente no copie props a `useState` (AUD-005) |
| App no arranca en prod por env | `apps/web/env.ts` valida variables (`validateProdEnv`); revisar logs `[env]` |
| `npm audit` falla en CI | AUD-003 |
| Build avisa de "Serializing big strings" | Aviso de webpack cache; no bloquea (AUD-028) |

## ContribuciÃ³n, licencia, mantenimiento
Flujo: rama â†’ PR a `main`/`develop` (CI en `ci.yml`). **Licencia: no hay archivo `LICENSE`** (AUD-029). Contacto/mantenedor: no consta en el repo (`SECURITY.md` existe; no lo contrastÃ© con esta auditorÃ­a).

---

# PARTE II â€” INFORME DE AUDITORÃA

## 1. Fecha, alcance, mÃ©todo, limitaciones
- **Fecha:** 2026-12-20. **Commit:** `6c987a6` ("feat(v2.2): avatar framesâ€¦"), Ã¡rbol limpio antes y despuÃ©s (`git status --short` vacÃ­o; los comandos de build regeneran `.next/` que estÃ¡ ignorado).
- **Alcance:** monorepo completo. Lectura dirigida de: configs, Docker/Caddy/workflows, middleware y auth guard, rutas API, `uploads`, acciones del mÃ³dulo de ejercicios y misiones, componentes de gestiÃ³n (ejercicios, misiones, links, temporadas, miembros), schema Prisma (relaciones), service worker. **No leÃ­ lÃ­nea a lÃ­nea** los ~64 archivos de acciones/servicios restantes ni las 21 migraciones SQL ni los emails; los hallazgos de esas zonas pueden estar incompletos.
- **MÃ©todo:** inspecciÃ³n estÃ¡tica + comandos de verificaciÃ³n (`npm run typecheck`, `npm run lint`, `npm audit`, `npm test -w @repo/web`, `npm run build`, `grep`/`Select-String`).
- **No verificado (y por quÃ©):** comportamiento en navegador/UX real y Lighthouse (sin navegador ni BD en el entorno de auditorÃ­a); e2e Playwright (requiere servidor y BD); funcionamiento real de Docker/Caddy/GitHub Actions/VPS; rama `AVATAR_STORAGE=s3`; envÃ­o de emails/push; staging.
- **Modo:** solo lectura; Ãºnicos archivos creados: `roadmap_despliegue.md` y este documento.

## 2. Estado del desarrollo y zonas
**SÃ³lido:** typecheck/lint/build/tests pasan; validaciÃ³n de env en runtime con zod (`env.ts`); aislamiento por `tenantId` en las acciones revisadas (ejercicios, avatar, members); webhook con API key + HMAC + lÃ­mite de cuerpo + deduplicaciÃ³n (`app/api/webhooks/sports-app/route.ts:21-80`); protecciÃ³n anti path traversal bÃ¡sica en `/uploads`; procesamiento de imagen con `sharp`; cabeceras de seguridad en middleware; contenedor con usuario no root.
**FrÃ¡gil:** gate de autenticaciÃ³n (solo `/dashboard` y `/api/posts`); estrategia de refresco de UI; despliegue/migraciones/backups sin probar; persistencia de uploads; dependencias.
**Plantilla / scaffolding:** `Dockerfile` raÃ­z duplicado, `ROADMAP_V2` y README de 110 KB (documentaciÃ³n histÃ³rica por fases), seeds de demo. *Todo el cÃ³digo es lÃ³gica propia del producto; no detectÃ© scaffolding sin personalizar de Next.js.* Hay muchos "HOTFIX vX.Y.Z" en historial y tests (`__tests__/hotfix-*.test.ts`), seÃ±al de evoluciÃ³n rÃ¡pida.
**Completitud:** no encontrÃ© funcionalidades prometidas sin implementaciÃ³n en las rutas revisadas; solo un `TODO` (`apps/web/app/dashboard/page.tsx:225`). La ruta `/dashboard/exercises` es solo un redirect a `/dashboard/training/exercises` (`apps/web/app/dashboard/exercises/page.tsx`).

## 3. Ciclo de vida por entidad (Entidad Ã— OperaciÃ³n)
Leyenda: âœ… correcto Â· âš ï¸ parcial Â· âŒ roto Â· `?` no revisado a fondo. *"Plan" no existe como entidad de entrenamiento; asumo MisiÃ³n (`Mission`) / Plantilla (`MissionTemplate`) â€” ver pregunta abierta.*

| Entidad | Crear | Listar/Leer | Editar | Eliminar | Persistir/Recargar | Evidencia |
|---|---|---|---|---|---|---|
| Ejercicio | âš ï¸ sin control de duplicados | âœ… `findExercisesForTenant` | âœ… | âŒ borrado fÃ­sico; `MissionExercise.exerciseId` â†’ `SetNull` y sin nombre de respaldo | âœ… | `exercise-service.ts:13-31`, `exercise-actions.ts:92`, `schema.prisma:625` |
| Ejercicio en misiÃ³n (`MissionExercise`) | âœ… | âœ… | âš ï¸ sin rollback ante error | âš ï¸ | âœ… | `MissionBuilder.tsx:178-211` |
| MisiÃ³n | âœ… (con `DUPLICATE_NAME` y sobrescritura) | âœ… | âœ… | `?` | âœ… | `NewMissionForm.tsx:56-79` |
| Plantilla de misiÃ³n | `?` | `?` | `?` | `?` | `?` | `template-actions.ts:88` (revalida `/dashboard/training`) |
| Deportista (`Member`) | âœ… | âœ… | `?` | âš ï¸ deja `User` huÃ©rfano; `catch` silencioso | âœ… | `member-actions.ts:244-256`, `schema.prisma:183` |
| Enlace externo | âœ… | âœ… | âœ… | âœ… | âš ï¸ copia local de props | `LinksManager.tsx:42,105-123` |
| Temporada | âœ… | âœ… | âœ… | âœ… | âš ï¸ copia local de props | `SeasonManager.tsx:23,61-95` |
| Avatar | âœ… | âŒ no se ve el nuevo hasta â‰¤1 h | âœ… | âœ… | âœ… (âš ï¸ en Docker sin volumen: se pierde) | `avatar-storage.ts:34-37`, `uploads/[...path]/route.ts:42` |
| Club/Tenant (super admin) | âœ… | âŒ sin autenticaciÃ³n | âœ… (action protegida) | `?` | âœ… | `super-admin/page.tsx:9`, `super-admin-actions.ts:48-50` |
Entidades no trazadas a fondo: Post/Feed, Banner, Grupo, Asistencia, Badge/Title/Frame, ApiKey/WebhookEvent, PushSubscription.

### Doble envÃ­o / doble clic
`ExerciseForm` usa `useTransition` pero **no deshabilita** el botÃ³n con `isPending` en lo que leÃ­ (lÃ­neas 79-92; no leÃ­ el JSX del botÃ³n completo) `[PROBABLE]`; `LinksManager`/`SeasonManager` usan `isPending` propio. No hay idempotencia en el servidor para crear ejercicios (sin Ã­ndice Ãºnico).

## 4. ðŸ”´ Problema prioritario: la UI no se actualiza hasta recargar
**Resultado honesto:** *no pude reproducirlo* (sin BD ni navegador). Lo que sÃ­ estÃ¡ demostrado y lo que es probable:

**Causas confirmadas en cÃ³digo**
1. **Avatares (AUD-004) `[CONFIRMADO]`.** `saveAvatar` devuelve siempre la misma URL por miembro (`avatar-storage.ts:37`: `/uploads/avatars/${tenantId}/${memberId}.webp`) y la ruta `/uploads` responde `Cache-Control: public, max-age=3600, immutable` (`route.ts:42`). El navegador no vuelve a pedir el archivo (ni siquiera al recargar, por `immutable` en la mayorÃ­a de navegadores) durante 1 h. Tras subir una foto, `router.refresh()` re-renderiza pero la `<img src>` es idÃ©ntica â†’ imagen vieja.

**Causas probables (AUD-005) `[PROBABLE]`** â€” mezcla de patrones:
2. **`revalidatePath` apunta a rutas equivocadas.** Ejercicios: `exercise-actions.ts:20-23` revalida `/dashboard/training` y `/dashboard/exercises`; la pantalla real es `/dashboard/training/exercises` (la otra solo redirige). Misiones: `mission-manage-actions.ts:77-78,202-321` revalida `/dashboard/missions/manage`, pero la gestiÃ³n actual vive en `/dashboard/training/missions` y `/dashboard/training/missions/[id]`. Funciona hoy porque los componentes llaman manualmente a `router.refresh()`; cualquier componente que olvide esa llamada (o cualquier acciÃ³n usada desde otra ruta) mostrarÃ¡ datos viejos.
3. **Estado duplicado (dos fuentes de verdad).** `LinksManager.tsx:42` y `SeasonManager.tsx:23` copian props a `useState` y nunca se resincronizan; si otra pestaÃ±a/usuario cambia datos, o si el servidor normaliza el objeto, la lista queda desfasada hasta recargar. (`MissionBuilder.tsx:142-144` sÃ­ resincroniza con `useEffect`, es el patrÃ³n correcto.)
4. **`router.push` seguido de `router.refresh()`** (`NewMissionForm.tsx:49-50,71-72,85-86`): el refresh se aplica a la ruta aÃºn actual. Inocuo porque el destino es dinÃ¡mico, pero indica falta de modelo mental claro.
5. **Mutaciones que dependen solo de `revalidatePath` en el servidor** (p. ej. `MembersList.tsx:52` llama `deleteMember` sin `router.refresh()`): funciona porque la acciÃ³n revalida exactamente `/dashboard/members` (`member-actions.ts:251`), pero es frÃ¡gil.

**Descartado con evidencia**
- *CachÃ© de datos de Next:* las pÃ¡ginas del dashboard son `force-dynamic` (layout `app/dashboard/layout.tsx:25-26` con `revalidate = 0`) y `staleTimes.dynamic = 0` (`next.config.mjs:40-43`); no hay `unstable_cache`, SWR ni React Query en el cÃ³digo (`grep`).
- *Servidor/proxy:* `Caddyfile.prod` solo comprime y aÃ±ade cabeceras; sin cachÃ©.
- *Service Worker:* `sw.js` no intercepta POST, `/api/*` ni peticiones RSC (`accept: text/x-component`); HTML es *network-first* (`sw.js:85-96`). No es la causa, aunque cachea HTML autenticado (AUD-014).
- *localStorage/`storage` entre pestaÃ±as:* no se usa para datos de negocio (no hay coincidencias de `BroadcastChannel` ni `storage` en componentes).

### ComparaciÃ³n de estrategias
| OpciÃ³n | Pros | Contras | Esfuerzo | Encaje con el stack |
|---|---|---|---|---|
| A. ActualizaciÃ³n local/optimista (`useOptimistic`) con rollback | Respuesta inmediata; ya parcialmente usada (`setLinks`) | Requiere rollback explÃ­cito; riesgo de divergencia | M | Alto (React 19) |
| B. RevalidaciÃ³n explÃ­cita centralizada (`revalidatePath/Tag` desde un helper) | Una sola fuente de rutas; compatible con Server Actions | Exige mantener el mapa de rutas | Sâ€“M | **Muy alto** (recomendada) |
| C. Capa Ãºnica de datos cliente (SWR/React Query) | Cache + invalidaciÃ³n declarativa | Segunda fuente de verdad junto a RSC; dependencia nueva | L | Bajo/medio |
| D. SincronizaciÃ³n entre pestaÃ±as (`BroadcastChannel`/`storage`) | Multi-pestaÃ±a | Complejidad; el caso de uso es poco frecuente | M | Solo si se pide |
| E. Tiempo real (SSE/WS/polling) | Datos vivos entre usuarios | Infra y costo; no justificado hoy (VPS Ãºnico, pocos usuarios/tenant) | Lâ€“XL | No recomendado ahora; si hace falta, polling con `visibilitychange` en feed/ranking |

**RecomendaciÃ³n mÃ­nima:** B (+ A solo en listas interactivas) + versionar URLs de avatar. **No** aÃ±adir C ni E.

### Regla de arquitectura (para toda mutaciÃ³n futura)
> **Toda mutaciÃ³n es una Server Action que (1) valida con zod, (2) autoriza por rol y `tenantId`, (3) escribe, (4) llama al helper central de revalidaciÃ³n del dominio (nunca `revalidatePath` suelto con strings) y (5) devuelve el registro resultante o un cÃ³digo de error tipificado. El cliente nunca copia props a `useState` salvo para estado efÃ­mero de formulario: usa la prop como verdad, `useOptimistic` para inmediatez y revierte ante `success:false`. Todo archivo en `app/actions/*` que haga `create/update/delete` debe importar el helper de revalidaciÃ³n (verificado por un script de CI). Los recursos con URL estable (avatares, logos) se versionan en la URL o usan `no-cache`+ETag.**

Criterio de aceptaciÃ³n: ver Fase 4 del roadmap (spec E2E "crear ejercicio â†’ aparece sin recargar").

## 5. Registro de hallazgos
Formato: **ID Â· CategorÃ­a Â· Sev Â· Esf. Â· Certeza** â†’ evidencia â†’ impacto â†’ recomendaciÃ³n â†’ fase.

### Seguridad
**AUD-001 Â· Seguridad Â· ðŸ”´ Â· M Â· [CONFIRMADO]** â€” `/super-admin` sin autenticaciÃ³n.
`apps/web/lib/auth-guard.ts:20`: `const PROTECTED_PREFIXES = ["/dashboard", "/api/posts"] as const;` Â· `apps/web/app/super-admin/page.tsx:8-16`: `export default async function SuperAdminTenantsPage() { const tenants = await prisma.tenant.findMany({ include: { _count â€¦ } }) â€¦` sin sesiÃ³n; `layout.tsx:1` es `"use client"`; `metrics/page.tsx`, `tenants/new/page.tsx`, `tenants/[id]/page.tsx` sin comprobaciÃ³n (grep `isSuperAdmin` fuera de `app/super-admin`: solo actions y dashboard). Las *actions* sÃ­ verifican (`super-admin-actions.ts:48-50`, `:78`, `:103`, `:162`).
Impacto: cualquiera (sin login) lista todos los clubes, conteos de usuarios/miembros y mÃ©tricas globales, y ve el formulario de ediciÃ³n de cualquier club (los datos de `tenants/[id]` incluyen email y telÃ©fono de contacto). No lo ejecutÃ© contra un servidor; la conclusiÃ³n se basa en el cÃ³digo (el middleware no cubre el prefijo y las pÃ¡ginas no validan). RecomendaciÃ³n: F1 Â· 1.1.

**AUD-003 Â· Dependencias Â· ðŸŸ  Â· L Â· [CONFIRMADO]** â€” `npm audit`: 28 vulnerabilidades (5 crÃ­ticas, 7 altas, 16 moderadas) en total; `npm audit --omit=dev`: 14 (1 crÃ­tica `cross-spawn 7.0.0â€“7.1.0`, 7 altas, 6 moderadas). Ejemplos: `ws` (DoS), `postcss` dentro de `next` (XSS/lectura de archivos, "fix available via npm audit fix --force â†’ next@16.5.3, breaking"), `tinypool` (RCE, dependencia de vitest, solo dev). `ci.yml` ejecuta `npm audit --audit-level=high --omit=dev` â‡’ el job `security` fallarÃ­a. RecomendaciÃ³n: F2 Â· 2.1.

**AUD-007 Â· Seguridad Â· ðŸŸ  Â· S Â· [CONFIRMADO]** â€” `/api/alerts` sin autenticaciÃ³n ni rate limit propio.
`apps/web/app/api/alerts/route.ts:18-25`: `POST â€¦ const json = await req.json(); â€¦ await sendAlert(parsed.data)`; no estÃ¡ en `PROTECTED_PREFIXES`; `handleRateLimits` (`middleware.ts:60-82`) solo limita auth, webhooks y feed; `isAllowedOrigin` acepta peticiones sin cabecera `Origin` (`middleware.ts:177`). Impacto: spam a Slack/email de alertas (hasta 2000 chars por mensaje). â†’ F1 Â· 1.2.

**AUD-012 Â· Seguridad Â· ðŸŸ¡ Â· M Â· [CONFIRMADO]** â€” CSP permisiva: `middleware.ts:229`: `"script-src 'self' 'unsafe-inline' 'unsafe-eval'"`; `:233`: `connect-src 'self' http://localhost:3000 http://127.0.0.1:3000`. Reduce la protecciÃ³n contra XSS (no encontrÃ© `innerHTML`; Ãºnico `dangerouslySetInnerHTML` en `app/layout.tsx:66` con variables de marca por tenant `brandVars` â€” **verificar que esos colores se validan** `[NO VERIFICADO]`). â†’ F7 Â· 7.2.

**AUD-013 Â· Privacidad Â· ðŸŸ¡ Â· S Â· [PROBABLE]** â€” `/uploads/**` sirve avatares sin autenticaciÃ³n (`uploads/[...path]/route.ts:16-47`; `/uploads` no estÃ¡ protegido por el guard). La ruta contiene `tenantId` y `memberId` (cuid, no adivinables) pero la URL queda en `avatarUrl`, visible para quien tenga acceso a feed/ranking. Hay mÃ³dulo de consentimiento para menores (migraciÃ³n `add_coppa_fields`). DecisiÃ³n del dueÃ±o.

**AUD-014 Â· Seguridad Â· ðŸŸ¡ Â· M Â· [CONFIRMADO]** â€” `sw.js:85-91` guarda en cachÃ© cualquier HTML 200 (`cache.put`) incluidas pÃ¡ginas `/dashboard/*` y no hay purga al cerrar sesiÃ³n; en un equipo compartido, el modo offline mostrarÃ­a datos del usuario anterior. â†’ F5 Â· 5.4.

**AUD-015 Â· Seguridad Â· ðŸŸ¡ Â· S Â· [CONFIRMADO]** â€” Credenciales fijas en seeds: `packages/db/scripts/seed-admin.ts:8` `hash("prisma1234", 10)`, `:41` imprime la contraseÃ±a; `seed-demo-user.ts:233-237` imprime email y password. Riesgo si se ejecuta en producciÃ³n. â†’ F1 Â· 1.4.

**AUD-023 Â· Seguridad Â· ðŸŸ¢ Â· S Â· [CONFIRMADO]** â€” `/api/health` devuelve el mensaje de la excepciÃ³n: `route.ts:30-32` `{ error: (error as Error).message, status: "error", database: "error" }`. â†’ F1 Â· 1.3.

**AUD-024 Â· Seguridad Â· ðŸŸ¢ Â· S Â· [CONFIRMADO]** â€” Cabeceras duplicadas/incoherentes: `middleware.ts:146` `Referrer-Policy: no-referrer` vs `Caddyfile.prod` `strict-origin-when-cross-origin`; HSTS en ambos. â†’ F7 Â· 7.3.

*Superficie y estado de seguridad (sin hallazgo):* sin secretos en el cÃ³digo ni en el historial de git (`git log --all -- .env prod.env staging.env` vacÃ­o; `.env`, `prod.env`, `staging.env` existen en el Ã¡rbol de trabajo pero estÃ¡n ignorados); cookies de sesiÃ³n configuradas en `packages/auth/src/config.ts:215-220` (no verifiquÃ© flags `HttpOnly/Secure/SameSite` lÃ­nea a lÃ­nea `[NO VERIFICADO]`); CSRF: Server Actions de Next verifican origen; webhook con HMAC y comparaciÃ³n segura (`safeCompare`).

### Datos / Estado
**AUD-002 Â· Despliegue/Datos Â· ðŸ”´ Â· S Â· [CONFIRMADO]** â€” Uploads sin volumen persistente. `apps/web/Dockerfile:68`: `ENV UPLOADS_DIR=/app/apps/web/public/uploads`; `docker-compose.prod.yml`: el servicio `web` no declara `volumes` (solo `db` `:20` y `proxy` `:75`; volÃºmenes de nivel superior `:94`: `postgres_prod_data`, `caddy_*`). Cada `docker compose up` con imagen nueva recrea el contenedor y borra avatares/logos mientras `Member.avatarUrl` sigue apuntando a ellos (enlaces rotos). â†’ F8 Â· 8.1. *(Logos de club: no verifiquÃ© dÃ³nde se guardan.)*

**AUD-004 Â· Datos/Estado Â· ðŸŸ  Â· S Â· [CONFIRMADO]** â€” Avatar con URL estable + `immutable` (ver Â§4).

**AUD-005 Â· Datos/Estado Â· ðŸŸ  Â· M Â· [PROBABLE]** â€” PatrÃ³n de refresco inconsistente (ver Â§4). Evidencia: `exercise-actions.ts:21-22`, `mission-manage-actions.ts:77-78`, `LinksManager.tsx:42`, `SeasonManager.tsx:23`, `NewMissionForm.tsx:71-72`.

**AUD-006 Â· Datos Â· ðŸŸ  Â· M Â· [CONFIRMADO]** (efecto en UI: `[PROBABLE]`) â€” Borrar ejercicio usado en misiones: `exercise-actions.ts:92` `await prisma.exercise.delete({ where: { id: exerciseId } })`; `schema.prisma:616,625`: `exerciseId String?` â€¦ `onDelete: SetNull`; `customName` solo se rellena para ejercicios ad-hoc. Las filas quedan sin nombre ni ejercicio; no se avisa del uso antes de confirmar (`ExerciseManager.tsx:64-73`). â†’ F3 Â· 3.1.

**AUD-010 Â· Bug Â· ðŸŸ¡ Â· S Â· [CONFIRMADO]** â€” `MissionBuilder.tsx:187-189`: `startTransition(async () => { await reorderMissionExercisesAction(...) })` ignora el resultado; `:194,201,208` igual para `sets/reps/rest` tras actualizar el estado local de forma optimista sin rollback. Si el servidor rechaza, la UI muestra valores que no estÃ¡n en BD hasta recargar. â†’ F3 Â· 3.4.

**AUD-011 Â· Bug Â· ðŸŸ¡ Â· S Â· [CONFIRMADO]** â€” Sin control de duplicados de ejercicio: `exercise-service.ts:13-31` crea directamente; `schema.prisma:591-611` sin `@@unique`. Las misiones sÃ­ lo controlan (`DUPLICATE_NAME`). â†’ F3 Â· 3.2.

**AUD-021 Â· Datos Â· ðŸŸ¡ Â· M Â· [PROBABLE]** â€” `member-actions.ts:250` borra solo `Member`; `schema.prisma:183` `user â€¦ onDelete: SetNull`: el `User` permanece (puede iniciar sesiÃ³n sin ficha; no verifiquÃ© quÃ© hace `authorize` en ese caso). `:253` `catch { return â€¦ INTERNAL_SERVER_ERROR }` oculta la causa. â†’ F3 Â· 3.3.

### Despliegue
**AUD-008 Â· Despliegue Â· ðŸŸ  Â· M Â· [PROBABLE]** â€” `deploy-prod.yml:138-141`: `npx prisma migrate deploy --schema=â€¦` dentro de la imagen `runner` (salida *standalone*, `apps/web/Dockerfile:52-62`); no verifiquÃ© que esa imagen contenga el CLI de Prisma ni que `prisma.config` estÃ© disponible; `run_migrations` es `false` por defecto (`:12-16`). Riesgo: despliegue de cÃ³digo con esquema desactualizado o paso de migraciÃ³n que falla. â†’ F8 Â· 8.2.

**AUD-009 Â· Despliegue Â· ðŸŸ  Â· L Â· [PROBABLE]** â€” `db-backup.yml:30-40` ejecuta `scripts/backup-db.sh` en un runner de GitHub con el secreto `DATABASE_URL`; en `docker-compose.prod.yml` el servicio `db` no publica puertos (solo `proxy` expone 80/443). Si `DATABASE_URL` apunta a ese Postgres, el runner no podrÃ¡ conectarse. AdemÃ¡s los uploads no estÃ¡n en el alcance del backup. Existe documentaciÃ³n `docs/ops/RESTORE_DRILL.md` (no ejecutada). â†’ F8 Â· 8.3.

**AUD-016 Â· Despliegue Â· ðŸŸ¡ Â· S Â· [CONFIRMADO]** â€” Dos Dockerfiles divergentes y versiones de Node mezcladas: `Dockerfile:2,20,36` `node:22-alpine`, `:56` `#COPY â€¦ /app/apps/web/public ./public` (comentado â‡’ sin `public`, sin `sw.js`/iconos); `apps/web/Dockerfile:41` `node:20-alpine` (copia `public`, `:60-62`) â€” es el que usa `deploy-prod.yml`; `.nvmrc` 20.18.0; `ci.yml:10` `"20"`; local v22.18.0. â†’ F2 Â· 2.2, F8 Â· 8.4.

**AUD-022 Â· Despliegue Â· ðŸŸ¡ Â· M Â· [PROBABLE]** â€” `deploy-prod.yml` solo es `workflow_dispatch` y construye/publica sin exigir CI verde. â†’ F2 Â· 2.3.

### Mantenibilidad / Docs
**AUD-017 Â· Mantenibilidad Â· ðŸŸ¡ Â· S Â· [CONFIRMADO]** â€” Archivos que no deben versionarse: 14 archivos de `.npm-cache/` (`git ls-files`), 5 `tsconfig.tsbuildinfo`; `ROADMAP_V2` sin extensiÃ³n (15 KB); `README.md` de 110 141 bytes. â†’ F6 Â· 6.1/6.5.

**AUD-018 Â· Pruebas Â· ðŸŸ¡ Â· L Â· [CONFIRMADO / e2e NO VERIFICADO]** â€” Tests unitarios (278) en gran parte con mocks; no hay test que verifique "mutar â†’ UI actualizada". Specs e2e existen (3) pero CI no los ejecuta (`ci.yml` sin `playwright`). Cobertura no medida en esta auditorÃ­a. â†’ F6 Â· 6.2.

**AUD-025 Â· Mantenibilidad Â· ðŸŸ¢ Â· S Â· [CONFIRMADO]** â€” `ServiceWorkerRegister.tsx:13` y `env.ts:117` `console.log`; `dashboard/page.tsx:225` `// TODO(V3.0): auditar pero no tocarlo en este hotfix`. Sin `@ts-ignore`/`any` explÃ­citos en el cÃ³digo de app (grep). â†’ F6 Â· 6.3.

**AUD-027 Â· Dependencias Â· ðŸŸ¢ Â· S Â· [CONFIRMADO]** â€” `packages/db/package.json`: `"@prisma/config": "^6.19.3"` (raÃ­z y web usan `^7.8.0`), `dotenv ^16.6.1` vs raÃ­z `^17.4.2`; `typescript` fijo `5.4.5` mientras el resto usa caret. â†’ F2 Â· 2.4.

**AUD-029 Â· DocumentaciÃ³n Â· ðŸŸ¢ Â· S Â· [CONFIRMADO]** â€” No hay `LICENSE` en la raÃ­z. â†’ F6 Â· 6.4.

### UX / Accesibilidad
**AUD-019 Â· UX Â· ðŸŸ¡ Â· S Â· [CONFIRMADO]** â€” Solo existen `app/error.tsx` y `app/global-error.tsx`; no hay `loading.tsx` ni `not-found.tsx` en `app/` (bÃºsqueda por nombre). â†’ F5 Â· 5.1.
**AUD-020 Â· Accesibilidad Â· ðŸŸ¡ Â· M Â· [CONFIRMADO]** â€” `ExerciseForm.tsx:107` `<label â€¦>Nombre</label>` sin `htmlFor` (patrÃ³n repetido en los demÃ¡s campos); `prefers-reduced-motion`/`useReducedMotion`: 1 coincidencia en `app` y `components`; confirmaciones destructivas con SweetAlert sin deshacer. Contraste y foco no medidos `[NO VERIFICADO]`. â†’ F5 Â· 5.2/5.5.
**AUD-026 Â· UX Â· ðŸŸ¢ Â· S Â· [CONFIRMADO]** â€” Errores crudos al usuario: `ExerciseManager.tsx:81` `text: result.error` (p. ej. `NOT_FOUND`); `ExerciseForm.tsx:55`. â†’ F5 Â· 5.3.

### Rendimiento
**AUD-028 Â· Rendimiento Â· ðŸŸ¢ Â· M Â· [NO VERIFICADO]** â€” Sin Lighthouse. Cifras del build: First Load JS compartido 103 kB; `/dashboard/members` 37.3 kB (204 kB First Load); middleware 85.5 kB; aviso webpack "Serializing big strings (212kiB)". ImÃ¡genes: `images.formats` avif/webp y `minimumCacheTTL: 60`. Todas las pÃ¡ginas del dashboard son dinÃ¡micas por diseÃ±o. â†’ F7 Â· 7.1.

## 6. Deuda tÃ©cnica priorizada
| Deuda | Tipo | Costo de no pagarla |
|---|---|---|
| Doble mecanismo de refresco (`revalidatePath` literal + `router.refresh()` manual) | Accidental | Cada pantalla nueva reintroduce el bug "no se ve hasta recargar" |
| Dos Dockerfiles/versiones de Node | Accidental | Despliegues distintos al CI; avatares/PWA rotos si se usa el raÃ­z |
| DocumentaciÃ³n por hotfix (README 110 KB, `ROADMAP_V2`) | Deliberada (historial) | Onboarding lento; riesgo de instrucciones obsoletas |
| Auth gate por prefijos en middleware | Accidental | Nuevas rutas quedan pÃºblicas por defecto (como `/super-admin`) â†’ invertir a "denegar por defecto" |
| Dependencias sin actualizar | Accidental | CI roto, vulnerabilidades explotables |
| Almacenamiento local de uploads | Deliberada | PÃ©rdida de archivos, escalado imposible |
| Tests con mocks sin e2e en CI | Accidental | Regresiones de integraciÃ³n (refresco, auth) no detectadas |

## 7. Resultados de los comandos ejecutados
| Comando | Resultado |
|---|---|
| `npm run typecheck` (6 workspaces) | exit 0, sin errores |
| `npm run lint` (`eslint .`) | exit 0, sin salida |
| `npm test -w @repo/web` | 63 archivos OK, 1 omitido; 278 tests OK, 3 omitidos; 11 s. Avisos de React (`layoutId`, `initial`) en `settings-tabs.test.ts` |
| `npm run build` | Ã‰xito (Next 15.5.29). Aviso `[webpack.cache.PackFileCacheStrategy] Serializing big strings (212kiB)`. `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` estÃ¡ticos; resto dinÃ¡mico (Æ’). First Load JS compartido 103 kB |
| `npm audit` | exit 1: 28 vulnerabilidades (16 moderadas, 7 altas, 5 crÃ­ticas) |
| `npm audit --omit=dev` | 14 vulnerabilidades (6 moderadas, 7 altas, 1 crÃ­tica) |
| `npm run test:e2e` | **No ejecutado** (requiere servidor y BD) |
| Lighthouse | **No ejecutado** |
| InstalaciÃ³n limpia (`npm ci`) | **No ejecutada** (no se alterÃ³ `node_modules`) |

## 8. GuÃ­a para futuras IAs y colaboradores
**Invariantes que no deben romperse**
1. Toda consulta/mutaciÃ³n de datos de club filtra por `session.user.tenantId`.
2. Toda acciÃ³n comprueba sesiÃ³n y rol antes de escribir (`COACH/ADMIN/OWNER` segÃºn caso; `isSuperAdmin` solo para panel global).
3. `/api/auth/*` queda fuera del guard (evita bucles de login) â€” `auth-guard.ts:43`.
4. Las pÃ¡ginas de `/dashboard` son dinÃ¡micas; no aÃ±adir `force-static` ni `unstable_cache` sin una estrategia de invalidaciÃ³n.
5. `apps/web/Dockerfile` copia `public/` y fija `UPLOADS_DIR`; no usar el Dockerfile raÃ­z.
6. El esquema se cambia **solo** con una migraciÃ³n nueva en `packages/db/prisma/migrations/` y `prisma migrate deploy`; nunca editar migraciones aplicadas.

**Patrones a seguir:** `services/` puros + acciÃ³n fina (`packages/exercise/src`); `withActionLogging` en acciones; zod en el borde; `MissionBuilder.tsx:142-144` (resync de props con `useEffect`); helper central de revalidaciÃ³n (por crear, Fase 4).

**Anti-patrones detectados:** `useState(initialProp)` sin resync (`LinksManager`, `SeasonManager`); `router.push` + `router.refresh()`; `revalidatePath` con rutas heredadas; `startTransition` sin comprobar `success`; `catch {}` que oculta el error (`member-actions.ts:253`); mostrar cÃ³digos de error al usuario; aÃ±adir rutas privadas fuera de `PROTECTED_PREFIXES`.

**Archivos delicados (leer antes de tocar):** `apps/web/middleware.ts`, `apps/web/lib/auth-guard.ts`, `packages/auth/src/config.ts`, `apps/web/env.ts` (valida y puede impedir arrancar), `apps/web/public/sw.js` (subir `CACHE_VERSION` al cambiarlo), `packages/db/prisma/schema.prisma` y migraciones, `apps/web/app/uploads/[...path]/route.ts`, `.github/workflows/deploy-prod.yml`, `docker-compose.prod.yml`, `apps/web/Dockerfile`.

**CÃ³mo verificar que un cambio no rompe nada**
```bash
npm run typecheck && npm run lint && npm test -w @repo/web && npm run build
npm audit --omit=dev --audit-level=high
npm run test:e2e   # tras Fase 6
```
Manual mÃ­nimo: login, crear/editar/borrar un ejercicio y ver el cambio sin recargar, subir avatar, `/api/health`, `/super-admin` sin sesiÃ³n.

**No tocar sin entender antes:** lÃ³gica de gamificaciÃ³n/puntos (`apps/web/services/gamification/*`, no auditada), webhook `sports-app` y cifrado (`lib/crypto.ts`), flujo COPPA/consentimiento, migraciones existentes.

## 9. Preguntas abiertas
1. Â¿QuÃ© pantallas concretas muestran el sÃ­ntoma? (ver roadmap, Decisiones #1.)
2. Â¿"Plan" = MisiÃ³n/Plantilla o un concepto no implementado?
3. Â¿QuÃ© hace `authorize` de next-auth con un `User` sin `Member`? (no verificado.)
4. Â¿DÃ³nde se guardan los logos de club y quÃ© hace `AVATAR_STORAGE=s3`?
5. Â¿Los valores de color de marca por tenant (`app/layout.tsx:66`) se sanean antes de inyectarse en `<style>`?
6. Â¿A quÃ© BD apunta el secreto `DATABASE_URL` del workflow de backup?

## 10. Glosario
**Tenant**: club (organizaciÃ³n aislada por `tenantId`). **Miembro/Deportista (`Member`)**: ficha deportiva, puede tener `User` asociado. **MisiÃ³n**: tarea/entrenamiento con XP, ejercicios y posible prueba. **Plantilla**: misiÃ³n predefinida reutilizable. **XP/Puntos/Nivel/Marco**: gamificaciÃ³n. **Super admin**: usuario con `isSuperAdmin` que administra clubes. **COPPA/consentimiento**: flujo de tutor para menores (`GUARDIAN_CONSENT_AGE`).

## 11. VerificaciÃ³n final (Fase 4 del encargo)
- [x] Hallazgos con ID, severidad, esfuerzo, certeza y evidencia (ruta:lÃ­nea) â€” AUD-001â€¦AUD-029 (resumen de conteo: ðŸ”´ 2 Â· ðŸŸ  7 Â· ðŸŸ¡ 13 Â· ðŸŸ¢ 7).
- [x] Rutas y lÃ­neas citadas reabiertas y comprobadas en una pasada final (p. ej. `auth-guard.ts:20`, `middleware.ts:146/229/233`, `uploads/route.ts:42`, `avatar-storage.ts:37`, `sw.js:85/91`, `exercise-actions.ts:92`, `schema.prisma:183/625`, `deploy-prod.yml:138-141`, `apps/web/Dockerfile:41/68`, `Dockerfile:56`). Algunos rangos de lÃ­nea de bloques (p. ej. `mission-manage-actions.ts:202-321`, `MissionBuilder.tsx:178-211`) se comprobaron por muestreo.
- [x] Todo hallazgo ðŸ”´/ðŸŸ  estÃ¡ cubierto por una fase del roadmap (001â†’F1, 002â†’F8, 003â†’F2, 004â†’F4, 005â†’F4, 006â†’F3, 007â†’F1, 008â†’F8, 009â†’F8). Los ðŸŸ¡/ðŸŸ¢ AUD-013 queda como decisiÃ³n del dueÃ±o; el resto tiene tarea.
- [x] Roadmap con 9 fases, sin dependencias circulares.
- [x] El problema "no se ve hasta recargar": causa raÃ­z confirmada (avatar) y probable (patrÃ³n de refresco), soluciÃ³n y criterio de aceptaciÃ³n; reproducciÃ³n manual obligatoria en F4.0.
- [x] No se modificÃ³ ningÃºn archivo salvo la creaciÃ³n de estos dos documentos (`git status` limpio de cambios en archivos rastreados; `.next/` y `node_modules` son artefactos ignorados regenerados por build/test).

