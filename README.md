# Prisma Patín (`patinaje-app`)

Plataforma web multi-club (multi-tenant) para escuelas y clubes de patinaje artístico: gestión de deportistas, misiones de entrenamiento con biblioteca de ejercicios, temporadas, gamificación (XP, niveles, insignias y marcos de avatar), muro de logros, blog/noticias, enlaces externos por audiencia, control de asistencia, notificaciones push y panel de super administración. UI en español (`lang="es"`).

> El registro histórico de fases de desarrollo anteriores se conserva en [`docs/README_HISTORICO.md`](./docs/README_HISTORICO.md).

---

## Características principales

- **Sitio público:** `/`, `/blog`, `/clases`, `/contacto`, `/galeria`, `/info`, `/join`, `/nosotros`, `/legal/*`.
- **Autenticación y cumplimiento:** `/auth/login`, `/auth/consent` (consentimiento de tutor según `GUARDIAN_CONSENT_AGE`), JWT (8 h) con `next-auth` v4.
- **Dashboard por club (`/dashboard/*`):** perfil, deportistas (`/dashboard/members`), misiones de atleta (`/dashboard/missions`), entrenamiento (`/dashboard/training/{exercises,missions,templates,reviews,links}`), temporadas, ranking, progreso, muro social, blog, asistencia y ajustes de club/banners/grupos/suscripción.
- **Super administración (`/super-admin/*`):** alta/gestión de clubes, branding y métricas (protegido por `isSuperAdmin`).
- **API y archivos:** `/api/health`, `/api/auth/[...nextauth]`, `/api/posts`, `/api/members/[id]/avatar`, `/api/push/(un)subscribe`, `/api/alerts`, `/api/sentry-tunnel`, `/api/webhooks/sports-app` y `/uploads/[...path]` (avatares y evidencias autenticados por tenant; logos de club públicos).
- **PWA:** `apps/web/public/sw.js` (v2, sin cachear HTML privado autenticado; limpieza automática al cerrar sesión) y Web Push (VAPID).

---

## Stack y versiones

| Componente | Versión / tecnología |
|---|---|
| Runtime | Node.js **22 LTS** (`>=22.0.0`, `.nvmrc`: `22.18.0`), npm `>=10` |
| Framework | Next.js **15.5.x** (App Router, `output: "standalone"`), React 19 |
| Lenguaje | TypeScript `5.4.5` (`--noEmit` estricto por workspace) |
| Base de datos | PostgreSQL 16 + Prisma `^7.8.0` (`@prisma/adapter-pg`) |
| Autenticación | `next-auth` `^4.24.11` (Credentials + JWT) |
| Estilos / UI | Tailwind CSS `^4.3.0`, Framer Motion (`reducedMotion="user"`), SweetAlert2 |
| Validación | Zod `^4.6.7` |
| Tests | Vitest `^2.1.0` (unitarios), Playwright `^1.65.0` (E2E) |
| Procesamiento / extras | `sharp`, `bcryptjs`, `web-push`, `resend`, `@upstash/ratelimit` |

---

## Requisitos previos

- **Node.js 22 LTS** (`nvm use` lee `.nvmrc`) y **npm >= 10**.
- **PostgreSQL 16** (local o mediante Docker).
- **Docker** y **Docker Compose v2** para despliegue o entornos contenerizados.

---

## Instalación en desarrollo

```bash
npm ci                      # Instala dependencias y ejecuta prisma generate
cp .env.example .env        # Completa las variables requeridas
npm run db:deploy           # Aplica migraciones Prisma en DATABASE_URL
npm run dev                 # Inicia Next.js dev (@repo/web)
```

Para crear el usuario inicial de desarrollo/super-admin (solo con `NODE_ENV !== "production"`):

```bash
SEED_ADMIN_PASSWORD="<clave-segura>" npx tsx packages/db/scripts/seed-admin.ts
npx tsx packages/db/scripts/create-super-admin.ts
```

---

## Variables de entorno

Las variables reales **nunca** deben subirse al repositorio (`.env`, `prod.env` y `staging.env` están en `.gitignore`). Esquema validado en [`apps/web/env.ts`](./apps/web/env.ts).

| Variable | Req. | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | Cadena de conexión PostgreSQL |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Sí (Compose) | Credenciales del contenedor `db` |
| `NEXTAUTH_SECRET` | Sí | Secreto JWT (>= 32 caracteres) |
| `NEXTAUTH_URL` | Sí | URL pública de la app (también define origen CORS base) |
| `AUTH_TRUST_HOST` | Prod tras proxy | `true` detrás de Caddy / reverse proxy HTTPS |
| `ALLOWED_ORIGINS` | Opcional | Orígenes CORS adicionales separados por coma |
| `ENCRYPTION_KEY` | Webhooks | 64 caracteres hex (32 bytes AES-GCM) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Push | Claves Web Push |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Recomendado | Rate limit distribuido (fallback en memoria por instancia) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Emails | Envío transaccional con Resend |
| `SENTRY_DSN` | Opcional | Telemetría mediante `/api/sentry-tunnel` |
| `SLACK_ALERT_WEBHOOK_URL`, `ALERT_EMAIL_TO` | Opcional | Destinos para `/api/alerts` |
| `GUARDIAN_CONSENT_AGE` | Opcional (`14`) | Edad mínima sin requerir consentimiento de tutor |
| `AVATAR_STORAGE` | Opcional (`local`) | `local` (disco/volumen) o `s3` |
| `UPLOADS_DIR` | Docker/VPS | Ruta persistente de uploads (en Docker: `/app/apps/web/public/uploads`) |
| `ALLOW_DEGRADED_PROD` | Opcional (`false`) | Permite arranque en prod si faltan servicios opcionales |
| `PROD_DOMAIN`, `PROD_IMAGE` | Compose prod | Dominio Caddy (por defecto `prismapatin.cl`) e imagen GHCR |

---

## Scripts disponibles

```bash
npm run dev                  # Desarrollo (@repo/web)
npm run build                # Build de producción Next.js standalone
npm run start                # Inicia build standalone
npm run typecheck            # TypeScript --noEmit en todos los workspaces
npm run lint                 # ESLint global
node scripts/check-revalidate.mjs  # Verifica que toda Server Action use lib/revalidate.ts
npm test -w @repo/web        # Pruebas unitarias e integración (Vitest)
npm run test:coverage -w @repo/web # Cobertura Vitest
npm run test:e2e             # Pruebas End-to-End (Playwright, requiere servidor + BD)
npm run db:generate          # Regenera Prisma Client
npm run db:deploy            # prisma migrate deploy
npm run db:migrate           # prisma migrate dev (solo local)
```

---

## Estructura del monorepo

```
apps/
  web/                  Aplicación Next.js 15 (App Router)
    app/                Rutas (public), auth, dashboard, super-admin, api, uploads
    app/actions/        Server Actions por dominio (con validación zod + tenantId + revalidación)
    components/         Componentes React por dominio
    lib/                auth-guard, permissions, revalidate, rate-limit, avatar-storage, error-messages
    services/           Lógica de negocio pura (gamification, webhooks, etc.)
    public/             sw.js, iconos PWA, uploads/ (volumen persistente)
    __tests__/          Suite Vitest
    e2e/                Suite Playwright
packages/
  auth/                 Configuración next-auth (JWT, credenciales, bloqueo sin Member activo)
  db/                   schema.prisma, migraciones, cliente singleton @prisma/adapter-pg, seeds
  exercise/             Módulo de biblioteca de ejercicios (actions, queries, services, UI)
  logger/               Logger JSON estructurado + withActionLogging
  types/                Tipos TypeScript compartidos
scripts/                Validadores CI, backups, restore y aprovisionamiento VPS
docs/                   Documentación operativa (docs/ops/), historial y roadmaps previos
```

---

## Arquitectura y flujo de datos

```mermaid
flowchart LR
  B[Navegador / PWA] -->|HTTPS| C[Caddy]
  C --> W[Next.js standalone :3000]
  W --> M[middleware: rate limit, CORS, CSP, auth guard]
  M --> RSC[Server Components force-dynamic]
  M --> SA[Server Actions]
  M --> API[Route Handlers /api/*]
  RSC --> P[(PostgreSQL 16 + Prisma)]
  SA --> P
  SA -->|helper lib/revalidate.ts| RSC
  API --> P
  W --> FS[(Volumen persistente: public/uploads)]
```

### Regla de arquitectura para mutaciones
Toda mutación debe seguir este contrato (verificado automáticamente por `node scripts/check-revalidate.mjs`):
1. Validar payload con **Zod**.
2. Autorizar rol y aislar siempre por `session.user.tenantId` (`isSuperAdmin` en panel global).
3. Ejecutar escritura en Prisma (y cuando aplique, rollback en UI o transacción).
4. Invocar un helper central de [`apps/web/lib/revalidate.ts`](./apps/web/lib/revalidate.ts) con las rutas reales (nunca `revalidatePath` ad-hoc).
5. Devolver `{ success, ... }` o código de error tipificado traducido con `mapActionError` en cliente; los componentes sincronizan su estado con las props del servidor sin copiar listas en `useState` desconectados.

---

## Build y despliegue en VPS

1. **Aprovisionar VPS Ubuntu:** revisar y ejecutar `scripts/setup-prod.sh` (Docker, UFW con puertos 22/80/443, Fail2ban, usuario sin privilegios).
2. **Preparar `/opt/patinaje-prod/`:** copiar `docker-compose.prod.yml`, `Caddyfile.prod` y crear `prod.env` (permisos `600`, a partir de `prod.env.example`).
3. **Configurar secretos GitHub Actions:** `PROD_SSH_HOST`, `PROD_SSH_USER`, `PROD_SSH_KEY`, `PROD_SSH_PORT`, en el environment `production`.
4. **Desplegar:** ejecutar el workflow `.github/workflows/deploy-prod.yml` tras verificar CI en verde (`verify-ci`), confirmando `production` y ejecutando `prisma migrate deploy` cuando existan migraciones pendientes.
5. **Backups y restauración:** programar el respaldo diario en el VPS (BD PostgreSQL + `/uploads`) y validar periódicamente según `docs/ops/RESTORE_DRILL.md`.

---

## Licencia

Software propietario. Ver [`LICENSE`](./LICENSE) — Todos los derechos reservados.
