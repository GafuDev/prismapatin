# Roadmap de despliegue a producción — Prisma Patín (`patinaje-app`)

Fecha de auditoría: 2026-12-20 · Commit auditado: `6c987a6` (árbol de trabajo limpio) · Detalle de hallazgos y evidencia: `Readme_auditoria.md` (Parte II).

## Resumen ejecutivo

- App multi-tenant para clubes de patinaje (Next.js 15 App Router + Prisma 7 + PostgreSQL 16, monorepo npm workspaces). Typecheck, lint y build pasan; 278 tests unitarios pasan.
- **Veredicto: NO listo para producción (con condiciones).** Hay 2 bloqueantes 🔴: el panel `/super-admin` no tiene autenticación (AUD-001) y los archivos subidos (avatares) viven dentro del contenedor sin volumen persistente (AUD-002).
- Riesgos altos 🟠: `npm audit --omit=dev` reporta 14 vulnerabilidades (1 crítica, 7 altas) y haría fallar el job `security` de CI (AUD-003); avatares "no se actualizan" por caché `immutable` (AUD-004); patrón de refresco de UI inconsistente (AUD-005); `/api/alerts` sin autenticación (AUD-007); migraciones y backups no verificados (AUD-008, AUD-009).
- No pude ejecutar la app contra una BD ni en un navegador: el flujo "no se ve hasta recargar" tiene causas **confirmadas en código** (AUD-004) y **probables** (AUD-005); la Fase 4 empieza con una reproducción obligatoria.
- 29 hallazgos: 2 🔴, 7 🟠, 13 🟡, 7 🟢. Las 9 fases abajo cubren todos los 🔴 y 🟠.

**Leyenda.** Severidad: 🔴 Crítica (bloquea producción / riesgo real / pérdida de datos) · 🟠 Alta · 🟡 Media · 🟢 Baja. Esfuerzo: S (<2 h) · M (2–8 h) · L (1–3 d) · XL (>3 d). Certeza: `[CONFIRMADO]` `[PROBABLE]` `[NO VERIFICADO]`.

**Mapa de dependencias entre fases:** F1 → F2 → F3 → F4 → F5 → F6 → F7 → F8 → F9 (F5, F6 y F7 podrían paralelizarse; F8 requiere F1, F2, F3; F9 requiere todas).

---

## Fase 1 — Bloqueantes de seguridad

**Objetivo / por qué primero:** cierra los accesos no autorizados; todo lo demás es irrelevante si cualquiera puede leer los datos de todos los clubes.
**Prerrequisitos:** ninguno.

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Criterio de aceptación |
|---|---|---|---|---|---|
| 1.1 | AUD-001 | `apps/web/lib/auth-guard.ts:20`, `apps/web/app/super-admin/layout.tsx` (es `"use client"`), `apps/web/app/super-admin/page.tsx`, `metrics/page.tsx`, `tenants/new/page.tsx`, `tenants/[id]/page.tsx` | (a) Añadir `"/super-admin"` a `PROTECTED_PREFIXES`. (b) Defensa en profundidad: crear un guard servidor reutilizando `isSuperAdmin(session)` de `apps/web/lib/permissions.ts:188` y llamarlo al inicio de **cada** `page.tsx` de super-admin (redirect a `/auth/login` si no hay sesión, `notFound()`/redirect a `/dashboard` si no es super admin). No se puede poner en el layout porque es client component. (c) En middleware comprobar además `token.isSuperAdmin` para `/super-admin`. | M | Sin sesión: `curl -i http://localhost:3000/super-admin` → 307 a `/auth/login`. Con usuario OWNER normal → no muestra datos. Con super admin → 200. Añadir test Vitest en `apps/web/__tests__/auth-guard.test.ts` para `isProtectedPath("/super-admin")`. |
| 1.2 | AUD-007 | `apps/web/app/api/alerts/route.ts:18-30`, `apps/web/middleware.ts:60-82`, `apps/web/lib/auth-guard.ts:20` | Exigir sesión (añadir `/api/alerts` a `PROTECTED_PREFIXES`) y añadir bucket de rate limit en `handleRateLimits` (p. ej. 10/min por IP/usuario). Decidir con el dueño si el endpoint lo usa código cliente sin sesión (ver "Decisiones"). | S | `curl -X POST /api/alerts` sin cookie → 401; con sesión y >10 req/min → 429. |
| 1.3 | AUD-023 | `apps/web/app/api/health/route.ts:30-32` | No devolver `error.message`; devolver solo `{status:"error",database:"error"}` y dejar el detalle en `logger.error`. | S | Con BD caída, el body no contiene texto de la excepción; status 503. |
| 1.4 | AUD-015 | `packages/db/scripts/seed-admin.ts:8,41`, `packages/db/prisma/seed-demo-user.ts:233-237` | Leer la contraseña de variable de entorno (o generarla aleatoria) y no imprimirla; añadir guarda `if (NODE_ENV==="production") throw`. | S | `grep -rn "prisma1234" packages scripts` → sin resultados. |

**Riesgos y trampas:** el middleware corre en Edge: usar solo `getToken`, no Prisma. `isSuperAdmin` viaja en el JWT (`packages/auth/src/config.ts:172`): comprobar que el token lo incluya antes de usarlo en middleware. Tras 1.1, `LoginForm.tsx:32-33` redirige a `/super-admin` tras login: verificar ese flujo.
**Definición de terminado:** 1.1–1.4 con su criterio verificado; tests nuevos en verde (`npm test -w @repo/web`).

---

## Fase 2 — Dependencias y CI en verde

**Objetivo:** que la tubería de CI pueda pasar y que el runtime esté alineado. **Por qué aquí:** el job `security` falla hoy y bloquearía cualquier build/despliegue guiado por CI.
**Prerrequisitos:** F1 (para no mezclar cambios de seguridad funcional con actualizaciones de dependencias).

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 2.1 | AUD-003 | `package.json`, `apps/web/package.json`, `package-lock.json` | Ejecutar `npm audit --omit=dev`, listar las 14 vulnerabilidades y resolver: `npm audit fix` para las no disruptivas (p. ej. `ws`); actualizar `next` a la última 15.x parcheada (rango actual `^15.1.4`, instalado 15.5.29) y revisar si el parche de `postcss` requiere 16.x; para el resto, `overrides` o aceptar riesgo documentado (p. ej. `cross-spawn` crítico es de Windows; el runtime es Alpine) con justificación en `SECURITY.md`. **No** usar `npm audit fix --force` sin revisar (instalaría `next@16`). | L | `npm audit --audit-level=high --omit=dev` termina con exit 0 (o con excepciones documentadas y `audit-ci`/allowlist en el workflow). `npm run typecheck && npm run lint && npm test -w @repo/web && npm run build` en verde. |
| 2.2 | AUD-016 | `.nvmrc` (20.18.0), `.github/workflows/ci.yml:10` (20), `apps/web/Dockerfile:41` (`node:20-alpine`), `Dockerfile:2,20,36` (`node:22-alpine`), `package.json` engines `>=20` | Decidir UNA versión (recomendado Node 22 LTS, es la usada localmente) y alinear `.nvmrc`, CI, ambos Dockerfiles; borrar el `Dockerfile` raíz o dejarlo como copia idéntica (ver Fase 8). | S | `grep -rn "node:\|NODE_VERSION\|node-version" Dockerfile apps/web/Dockerfile .github .nvmrc` muestra la misma major. |
| 2.3 | AUD-022 | `.github/workflows/deploy-prod.yml:1-30` | Añadir verificación de que CI del commit está en verde antes de construir (job que consulte el estado del commit, o `needs` vía `workflow_call` reutilizando `ci.yml`). | M | Lanzar el workflow sobre un commit con CI rojo → falla en el primer job. |
| 2.4 | AUD-027 | `packages/db/package.json` (`@prisma/config ^6.19.3`, `dotenv ^16.6.1` vs raíz `^7.8.0` / `^17.4.2`) | Alinear versiones; fijar `typescript` de forma coherente. | S | `npm ls @prisma/config dotenv` sin duplicados conflictivos; `npm run db:generate` OK. |

**Riesgos:** Next 15→16 es *breaking*; evitarlo si no es imprescindible. Cambiar Node base puede alterar el binario nativo de `sharp`: reconstruir la imagen y probar subida de avatar.
**Terminado:** CI completo en verde en un PR de prueba.

---

## Fase 3 — Integridad de datos y ciclo de vida (CRUD)

**Objetivo:** que borrar/editar entidades no deje datos huérfanos ni silenciosos. **Prerrequisitos:** F2.

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 3.1 | AUD-006 | `packages/exercise/src/actions/exercise-actions.ts:92`, `packages/db/prisma/schema.prisma:613-628`, `apps/web/components/missions/*` (donde se renderiza el nombre del ejercicio) | Al borrar un ejercicio usado por misiones: (opción recomendada) **soft delete** (`isActive=false`, ya existe en el modelo y `findExercisesForTenant` filtra por él) en vez de `prisma.exercise.delete`; o copiar `exercise.name` a `MissionExercise.customName` antes de borrar. Mostrar al usuario cuántas misiones lo usan antes de confirmar. | M | Test: crear ejercicio → añadirlo a misión → borrarlo → la misión sigue mostrando el nombre. `npm test -w @repo/web`. |
| 3.2 | AUD-011 | `packages/exercise/src/services/exercise-service.ts:13-31`, `exercise-actions.ts:36-47` | Rechazar nombre duplicado (case-insensitive, mismo tenant + globales) devolviendo `DUPLICATE_NAME`; manejar en `ExerciseForm.tsx` con mensaje claro. Opcional: índice único parcial vía migración nueva. | S–M | Crear dos veces "Sentadilla" → segundo intento muestra error legible. |
| 3.3 | AUD-021 | `apps/web/app/actions/member-actions.ts:244-256`, `schema.prisma:183` | Decidir política (ver "Decisiones"): al borrar un `Member`, o bien eliminar/desactivar su `User` en la misma transacción (`prisma.$transaction`), o bloquear el login de usuarios sin `Member`. No tragar el error en el `catch` (`:253`): loguearlo. | M | Tras eliminar una deportista, su email ya no puede iniciar sesión. |
| 3.4 | AUD-010 | `apps/web/components/missions/MissionBuilder.tsx:178-211` | En `handleMove`, `handleUpdateSets/Reps/Rest`: comprobar `result.success`; si falla, revertir el estado local (rollback) y mostrar `toastError`. | S | Simular fallo del action (mock) → la UI vuelve al valor previo. |

**Riesgos:** cambiar a soft-delete exige revisar otras consultas que listen ejercicios (grep `prisma.exercise`). Migración de índice único puede fallar si ya existen duplicados: consultar primero.
**Terminado:** tabla Entidad×Operación del README_auditoria sin ❌ en Ejercicio y Deportista.

---

## Fase 4 — Solución del problema "no se ve hasta recargar"

**Objetivo:** que toda mutación se refleje sin recarga y que no reaparezca. **Prerrequisitos:** F3 (los flujos de borrado ya son correctos).

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 4.0 | AUD-005 | — | **Reproducir primero** en `npm run dev` + BD local: anotar *exactamente* qué pantallas no se actualizan (crear ejercicio, crear misión, añadir ejercicio a misión, etc.) con la consola de red abierta. Registrar resultado en un comentario del PR. | S | Lista escrita de pantallas afectadas; si ninguna del código de ejercicios/misiones falla, redirigir esfuerzo a 4.1 (avatar). |
| 4.1 | AUD-004 | `apps/web/lib/avatar-storage.ts:34-37`, `apps/web/app/uploads/[...path]/route.ts:42`, `apps/web/app/actions/avatar-actions.ts:65-66`, `apps/web/components/profile/AvatarUploader.tsx` | Hacer la URL versionada: guardar `avatarUrl` con `?v=<timestamp>` (o nombre `{memberId}-{hash}.webp` y borrar el anterior); cambiar `Cache-Control` a `public, max-age=31536000, immutable` **solo** si el nombre incluye hash; si el nombre es estable, usar `max-age=0, must-revalidate` + `ETag`. | S | Cambiar avatar → la imagen nueva se ve sin recargar y sin esperar 1 h; `curl -I /uploads/avatars/<t>/<m>.webp` muestra la cabecera esperada. |
| 4.2 | AUD-005 | `packages/exercise/src/actions/exercise-actions.ts:20-23`, `apps/web/app/actions/mission-manage-actions.ts:77-78,202-321`, `apps/web/app/actions/mission-actions.ts:138-139`, `template-actions.ts:88`, `link-actions.ts`, `groups-actions.ts` | Centralizar rutas en un único módulo `apps/web/lib/revalidate.ts` (`revalidateTraining()`, `revalidateMissions()`, …) que revalide las rutas **reales** (`/dashboard/training/exercises`, `/dashboard/training/missions`, `/dashboard/training/missions/[id]` con tipo `page`, `/dashboard/missions`). Eliminar `"/dashboard/exercises"` (solo redirige) y rutas que no existen como pantallas de lista. Usar `revalidatePath(path, "layout")` solo si el layout muestra datos. | M | Test unitario que mockea `next/cache` y comprueba qué rutas revalida cada acción; todas deben existir en `apps/web/app` (script que lo verifique). |
| 4.3 | AUD-005 | `apps/web/app/dashboard/links/LinksManager.tsx:42`, `apps/web/app/dashboard/seasons/manage/SeasonManager.tsx:23`, `components/missions/NewMissionForm.tsx:49-50,71-72,85-86` | (a) Estados locales copiados de props (`useState(initialX)`): reemplazar por la prop como única fuente de verdad + `useOptimistic` para la mutación, o añadir `useEffect(() => setX(initialX), [initialX])` (patrón ya usado en `MissionBuilder.tsx:142-144`). (b) Quitar `router.refresh()` inmediatamente después de `router.push()` (se ejecuta sobre la ruta anterior): el destino es dinámico y se renderiza fresco. | M | En dos pestañas: crear temporada en A, tras `router.refresh()`/revalidación B la muestra; crear misión → llega al detalle con datos actuales. |
| 4.4 | AUD-005 | `docs/` (nuevo apartado en `Readme_auditoria.md` ya incluido) | Adoptar la **regla de arquitectura** de la Parte II (§"Regla de arquitectura"): toda mutación = Server Action que (1) valida, (2) escribe, (3) llama a helper de revalidación central, (4) devuelve el objeto resultante; el cliente aplica `useOptimistic` o `router.refresh()` y revierte ante error. Añadir test de lint simple (`scripts/`) que falle si un archivo `app/actions/*.ts` con `prisma.*.create|update|delete` no importa el helper. | M | `node scripts/check-revalidate.mjs` (nuevo) sale 0. |

**Riesgos:** revalidar de más cuesta rendimiento (todas las páginas del dashboard ya son `force-dynamic`, por lo que el coste es bajo). `revalidatePath` con segmentos dinámicos exige la ruta literal con `[id]` y tipo `"page"`. No introducir SWR/React Query: sería una segunda fuente de verdad.
**Tiempo real:** no recomendado (ver Parte II §D): app de club con pocos usuarios concurrentes por tenant; basta con revalidación + refresco al volver a la pestaña (`visibilitychange`) si se pide.
**Terminado:** 4.0–4.4 hechos; checklist manual de las pantallas listadas en 4.0 sin recarga.

---

## Fase 5 — UX y accesibilidad

**Prerrequisitos:** F4 (el feedback depende del flujo de datos correcto).

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 5.1 | AUD-019 | `apps/web/app/dashboard/loading.tsx` (nuevo), `apps/web/app/not-found.tsx` (nuevo), `apps/web/app/dashboard/training/loading.tsx` | Crear `loading.tsx` (esqueleto) para `/dashboard` y `/dashboard/training`, y `not-found.tsx` global en español. | S | Visitar `/ruta-inexistente` muestra página propia, no la de Next. |
| 5.2 | AUD-020 | `packages/exercise/src/components/ExerciseForm.tsx:107-…` y demás formularios | Asociar cada `<label>` con `htmlFor`/`id` (o envolver el input); revisar contraste de `text-slate-400/500` sobre blanco (WCAG AA 4.5:1); respetar `prefers-reduced-motion` en animaciones de `framer-motion` (hoy solo 1 coincidencia en el código). | M | Navegación solo con teclado completa el formulario; Lighthouse Accesibilidad ≥ 90 en `/auth/login`, `/dashboard/training/exercises`. |
| 5.3 | AUD-026 | `packages/exercise/src/components/ExerciseForm.tsx:55`, `ExerciseManager.tsx:81` | Mapear códigos (`BAD_REQUEST`, `NOT_FOUND`, `FORBIDDEN`) a mensajes en español. | S | Forzar error → texto comprensible. |
| 5.4 | AUD-014 | `apps/web/public/sw.js:85-96`, componente de logout | No cachear HTML autenticado (`/dashboard`, `/super-admin`): limitar `PAGES_CACHE` a páginas públicas; al cerrar sesión enviar mensaje al SW para `caches.delete`. | M | Tras logout, en modo offline `/dashboard` no muestra datos previos. |
| 5.5 | AUD-020 | acciones destructivas | Añadir "Deshacer" (toast con acción durante 5 s para soft-delete de ejercicio) — opcional si 3.1 usa soft delete. | M | — |

**Riesgos:** cambiar `sw.js` requiere subir `CACHE_VERSION` y probar actualización del SW en un navegador con SW antiguo instalado.
**Terminado:** checklist de 5.1–5.4 verificada manualmente en móvil (360 px) y escritorio.

---

## Fase 6 — Mantenibilidad y pruebas

**Prerrequisitos:** F3–F4 (las pruebas nuevas cubren su comportamiento).

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 6.1 | AUD-017 | `.npm-cache/` (14 archivos versionados), `*/tsconfig.tsbuildinfo` (5 versionados), `ROADMAP_V2` (sin extensión), `.gitignore` | `git rm -r --cached .npm-cache` y `git rm --cached **/tsconfig.tsbuildinfo`; añadir `.npm-cache/` y `*.tsbuildinfo` a `.gitignore`; renombrar `ROADMAP_V2` → `docs/ROADMAP_V2.md`. | S | `git ls-files | grep -E "npm-cache|tsbuildinfo"` vacío. |
| 6.2 | AUD-018 | `playwright.config.ts`, `apps/web/e2e/*.spec.ts`, `.github/workflows/ci.yml` | Ejecutar los 3 specs e2e (`auth`, `dashboard`, `missions`) contra BD de pruebas y añadirlos a CI (job con servicio postgres). Añadir spec "crear ejercicio → aparece sin recargar". | L | `npm run test:e2e` en verde; el spec nuevo falla si se quita la revalidación. |
| 6.3 | AUD-025 | `apps/web/components/pwa/ServiceWorkerRegister.tsx:13`, `apps/web/env.ts:117`, `apps/web/app/dashboard/page.tsx:225` | Eliminar `console.log` (usar `logger`), resolver o ticketear el `TODO(V3.0)`. | S | `grep -rn "console.log" apps/web --include=*.ts* --exclude-dir=__tests__` sin resultados en código de app. |
| 6.4 | AUD-029 | raíz | Añadir `LICENSE` (o declarar "propietario" en README). | S | Archivo presente. |
| 6.5 | AUD-017 | `README.md` (110 KB) | Sustituir por el README de la Parte I de `Readme_auditoria.md` y mover el histórico a `docs/`. (No sobrescribir sin confirmación del dueño.) | S | Un nuevo colaborador levanta el proyecto siguiendo solo el README. |

**Terminado:** `git status` limpio tras `npm ci && npm run build`; e2e en CI.

---

## Fase 7 — Rendimiento y endurecimiento de cabeceras

**Prerrequisitos:** F5 (UI estable para medir).

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 7.1 | AUD-028 | — | Medir con Lighthouse (móvil) `/`, `/auth/login`, `/dashboard`, `/dashboard/members` sobre build de producción; guardar cifras. Revisar `/dashboard/members` (37.3 kB de página, 204 kB First Load) y lista sin virtualizar. | M | Informe con LCP/CLS/TBT; metas: LCP < 2.5 s, CLS < 0.1. |
| 7.2 | AUD-012 | `apps/web/middleware.ts:226-240` | Quitar `http://localhost:3000`/`127.0.0.1` de `connect-src` en producción; migrar a CSP con *nonce* y eliminar `'unsafe-eval'`/`'unsafe-inline'` en `script-src` si Next lo permite (probar en navegador, ver consola CSP). | M | `curl -sI https://dominio/ \| findstr Content-Security-Policy` sin `unsafe-eval`; app funcional. |
| 7.3 | AUD-024 | `middleware.ts:146-151`, `Caddyfile.prod:4-9` | Dejar HSTS/X-Frame/nosniff en un solo sitio (recomendado: Caddy) y unificar `Referrer-Policy`. | S | Una sola cabecera de cada tipo en `curl -I`. |

**Riesgos:** CSP estricta rompe scripts inline de Next/Sentry; desplegar primero en staging con `Content-Security-Policy-Report-Only`.

---

## Fase 8 — Preparación del VPS y despliegue

**Prerrequisitos:** F1, F2, F3 (y F4 recomendado).

| Tarea | Hallazgo | Archivos | Qué cambiar | Esf. | Aceptación |
|---|---|---|---|---|---|
| 8.1 | AUD-002 | `docker-compose.prod.yml` (servicio `web`; hoy solo `db` en `:20` y `proxy` declaran `volumes`), `docker-compose.staging.yml`, `apps/web/Dockerfile:64-68` | Añadir volumen nombrado `uploads_prod_data:/app/apps/web/public/uploads` al servicio `web` (el dueño de `/app/apps/web/public/uploads` es `nextjs:1001`; inicializar permisos). Alternativa: `AVATAR_STORAGE=s3` (existe en `env.ts:34`, no verifiqué la implementación S3). | S | Subir avatar → `docker compose up -d --force-recreate web` → el avatar sigue accesible. |
| 8.2 | AUD-008 | `.github/workflows/deploy-prod.yml:138-142`, `apps/web/Dockerfile` | La imagen runner es *standalone*: no verifiqué que contenga el CLI de Prisma. Probar `docker compose run --rm web npx prisma migrate deploy` en staging con una BD vacía y con una BD con migraciones pendientes; si falla, añadir etapa/imagen "migrator" con `prisma` instalado y ejecutar ahí. Hacer que `run_migrations` sea `true` por defecto o que el smoke test falle si hay migraciones pendientes. | M | Desplegar en staging un commit con migración nueva → `prisma migrate status` sin pendientes. |
| 8.3 | AUD-009 | `.github/workflows/db-backup.yml:30-40`, `scripts/backup-db.sh`, `docker-compose.prod.yml` | Confirmar a qué BD apunta el secreto `DATABASE_URL` (el servicio `db` no publica puertos). Si es el Postgres del compose, ejecutar el backup **en el VPS** (cron + `docker compose exec db pg_dump`) y subir cifrado a S3. Incluir el volumen de uploads en el backup. Hacer un *restore drill* real (`docs/ops/RESTORE_DRILL.md`). | L | Existe un backup de < 24 h descargable y restaurable en un Postgres limpio; tiempo de restauración medido. |
| 8.4 | AUD-016 | `Dockerfile` (raíz) | Eliminar el Dockerfile raíz (diverge: `Dockerfile:56` comenta el `COPY public`, Node 22; el de CI es `apps/web/Dockerfile`) o convertirlo en idéntico. Actualizar `docker-compose.yml` si lo referencia. | S | `grep -rn "Dockerfile" .github docker-compose*.yml` apunta a un único archivo. |
| 8.5 | — | VPS | Ejecutar `scripts/setup-prod.sh` (ufw + fail2ban + Docker, ya presentes en el script) tras revisarlo; usuario sin privilegios para SSH; puertos expuestos solo 22/80/443; `prod.env` con permisos 600 y valores nuevos (no reutilizar los de desarrollo). | M | `ss -tlnp` muestra solo 22/80/443 públicos; `ufw status` activo. |
| 8.6 | — | `Caddyfile.prod`, DNS | Dominio `prismapatin.cl` (valor por defecto del compose): confirmar que el DNS apunta al VPS; comprobar emisión de certificado y redirección HTTP→HTTPS. | S | `curl -I http://dominio` → 308 a https; certificado válido. |

**Riesgos:** perder avatares al primer redeploy si 8.1 no está hecho antes. `GITHUB_TOKEN` se usa para `docker login` en el VPS (`deploy-prod.yml:118`): vale solo mientras dura el job, suficiente para el `pull` inmediato.
**Terminado:** staging completo (`docker-compose.staging.yml`) desplegado con el mismo procedimiento que producción.

---

## Fase 9 — Verificación final y go-live

**Prerrequisitos:** F1–F8.

1. `npm ci && npm run db:generate && npm run typecheck && npm run lint && npm test -w @repo/web && npm run build` → todo exit 0.
2. `npm audit --omit=dev --audit-level=high` → exit 0 (o excepciones documentadas).
3. `npm run test:e2e` en verde.
4. Staging: pruebas de humo manuales (checklist abajo) y Lighthouse.
5. Revisar tabla de seguimiento: todas las casillas marcadas.

### Checklist go-live
- [ ] `prod.env` completo (ver tabla de variables en `Readme_auditoria.md`), `NEXTAUTH_SECRET` ≥ 32 chars, `ENCRYPTION_KEY` 64 hex, `ALLOW_DEGRADED_PROD` sin definir.
- [ ] Super admin creado con `packages/db/scripts/create-super-admin.ts` (contraseña fuerte, no la del seed).
- [ ] Backup previo al despliegue + restore drill hecho.
- [ ] Volumen de uploads montado (8.1).
- [ ] DNS, certificado TLS y redirección verificados.
- [ ] Sentry/alertas (`SLACK_ALERT_WEBHOOK_URL` o `ALERT_EMAIL_TO`) configurados y probados.
- [ ] Plan de rollback probado en staging.

### Checklist post-despliegue (smoke tests)
- [ ] `GET /api/health` → 200 `{"database":"ok","status":"ok"}`.
- [ ] `/super-admin` sin sesión → redirige a login.
- [ ] Login como OWNER, crear ejercicio, verlo sin recargar; añadirlo a una misión.
- [ ] Subir avatar, verlo al instante; redeploy y comprobar que persiste.
- [ ] `robots.txt`, `sitemap.xml`, `manifest.webmanifest` responden (existen en el build).
- [ ] Logs del contenedor sin errores 5xx durante 30 min; backup nocturno siguiente ejecutado.

---

## Tabla de seguimiento

| Fase | Tarea | Hallazgo | Estado |
|---|---|---|---|
| F1 | 1.1 Guardar `/super-admin` | AUD-001 | [x] |
| F1 | 1.2 Proteger `/api/alerts` | AUD-007 | [x] |
| F1 | 1.3 Health sin detalle de error | AUD-023 | [x] |
| F1 | 1.4 Seeds sin contraseña fija | AUD-015 | [x] |
| F1 | 1.5 Proteger avatares en `/uploads` por tenant (logos públicos) | AUD-013 | [x] |
| F2 | 2.1 Dependencias vulnerables | AUD-003 | [x] |
| F2 | 2.2 Alinear versión de Node | AUD-016 | [x] |
| F2 | 2.3 Deploy condicionado a CI | AUD-022 | [x] (pendiente disparo manual en GitHub Actions) |
| F2 | 2.4 Alinear versiones de paquetes | AUD-027 | [x] |
| F3 | 3.1 Borrado seguro de ejercicio | AUD-006 | [x] |
| F3 | 3.2 Ejercicios duplicados | AUD-011 | [x] |
| F3 | 3.3 Borrado de deportista/usuario | AUD-021 | [x] |
| F3 | 3.4 Rollback en MissionBuilder | AUD-010 | [x] |
| F4 | 4.0 Reproducir síntoma | AUD-005 | [x] |
| F4 | 4.1 Avatar versionado | AUD-004 | [x] |
| F4 | 4.2 Helper central de revalidación | AUD-005 | [x] |
| F4 | 4.3 Eliminar estados duplicados / push+refresh | AUD-005 | [x] |
| F4 | 4.4 Regla de arquitectura + chequeo | AUD-005 | [x] |
| F5 | 5.1 loading / not-found | AUD-019 | [x] |
| F5 | 5.2 Accesibilidad de formularios | AUD-020 | [x] (verificación manual de contraste visual y lector pendiente en navegador) |
| F5 | 5.3 Mensajes de error legibles | AUD-026 | [x] |
| F5 | 5.4 Service Worker sin HTML privado | AUD-014 | [x] |
| F5 | 5.5 Deshacer en borrados (opcional) | AUD-020 | [x] |
| F6 | 6.1 Higiene del repositorio | AUD-017 | [x] |
| F6 | 6.2 E2E en CI | AUD-018 | [x] (pendiente ejecución runtime con Docker/BD y CI en GitHub) |
| F6 | 6.3 console.log / TODO | AUD-025 | [x] |
| F6 | 6.4 Licencia | AUD-029 | [x] |
| F6 | 6.5 README definitivo | AUD-017 | [x] |
| F7 | 7.1 Medición Lighthouse | AUD-028 | [ ] (pendiente BD/servidor runtime para medir `/` y `/dashboard/*`) |
| F7 | 7.2 CSP | AUD-012 | [x] (pendiente `curl -sI` en dominio HTTPS y consola browser en staging) |
| F7 | 7.3 Cabeceras duplicadas | AUD-024 | [x] (pendiente `curl -I` contra Caddy en staging/prod) |
| F8 | 8.1 Volumen de uploads | AUD-002 | [x] (config Compose lista; pendiente prueba de recreación de contenedor en VPS/Docker) |
| F8 | 8.2 Migraciones en deploy | AUD-008 | [x] (etapa `migrator` y `run_migrations: true` listos; pendiente prueba en staging/Docker) |
| F8 | 8.3 Backups reales + restore | AUD-009 | [x] (`scripts/backup-vps-cron.sh` y runbook listos; pendiente cron real + restore drill en VPS) |
| F8 | 8.4 Un solo Dockerfile | AUD-016 | [x] |
| F8 | 8.5 Endurecer VPS | — (buena práctica, `setup-prod.sh`) | [ ] (script endurecido; pendiente ejecución en VPS real) |
| F8 | 8.6 DNS/TLS | — (checklist de despliegue) | [ ] (pendiente verificación DNS/HTTPS en `prismapatin.cl`) |
| F9 | 9.1 Verificación completa y go-live | todos | [x] (verificación offline completa en verde: `npm ci`, `audit`, `db:generate`, `typecheck`, `lint`, `check-revalidate`, Vitest, `build`; pendientes E2E/Lighthouse y smoke/VPS por Docker Daemon inactivo y entorno VPS externo) |

AUD-013 (uploads públicos sin auth) queda pendiente de decisión del dueño (ver abajo); si se decide protegerlos, añadir una tarea 1.5.

---

## Decisiones pendientes del dueño del proyecto

| # | Pregunta | Recomendación |
|---|---|---|
| 1 | ¿Qué pantallas exactas "no se actualizan hasta recargar"? ¿Solo ejercicios/planes o también avatares, enlaces, temporadas? | Indicar al menos una con pasos; sin eso, F4.0 debe reproducirlo. |
| 2 | "Plan": ¿corresponde a **misiones** (`Mission`) y plantillas (`MissionTemplate`)? No existe una entidad llamada "plan" de entrenamiento; `plan` en el código es el plan comercial del tenant (`PlanTier`). | Confirmar; el roadmap asume Mision = plan de entrenamiento. |
| 3 | ¿Los avatares/logos de menores deben ser públicos por URL (`/uploads/...`)? | Servirlos solo a usuarios autenticados del mismo tenant (AUD-013) si hay menores de edad (existe módulo COPPA/consentimiento). |
| 4 | Al eliminar una deportista, ¿se elimina también su cuenta de usuario? | Sí, en la misma transacción (con confirmación explícita). |
| 5 | ¿`/api/alerts` lo usa código cliente sin sesión? | Si no hay uso sin sesión, exigir sesión. |
| 6 | ¿A qué BD apunta el secreto `DATABASE_URL` del workflow de backup? | Backup ejecutado en el VPS (cron) en lugar de desde GitHub Actions. |
| 7 | ¿Se usará S3 para uploads (`AVATAR_STORAGE=s3`) o disco del VPS? | Disco + volumen + backup (más simple para un solo VPS). |
| 8 | ¿Node 20 o 22 como versión oficial? | 22 LTS. |
| 9 | ¿Licencia del código? | Declarar propietario/privada si no se publica. |

## Fuera de alcance / ideas futuras

- Migración a Next 16 (solo si el parche de `postcss` lo exige y tras probar en staging).
- Tiempo real (SSE/WebSocket) para feed y ranking: no justificado hoy; reconsiderar si hay muchos usuarios simultáneos por club.
- Sustituir `next-auth` v4 por Auth.js v5.
- Virtualización de listas largas (miembros, feed) si crecen a cientos de filas.
- Observabilidad avanzada (métricas Prometheus, dashboards).
- Internacionalización (hoy todo en español, `lang="es"` en `apps/web/app/layout.tsx:63`).
- Reducir README histórico (110 KB) a documentación por temas en `docs/`.
