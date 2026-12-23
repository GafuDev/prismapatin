# Estado de fases — Prisma Patín
Commit actual: `d370da3` → validación Docker local `healthy` | Fecha: `2026-12-22` | Fuente: roadmap_despliegue.md + Readme_auditoria.md

| Fase | Tarea | Hallazgo | Estado | Commit | Pendiente de verificación |
|---|---|---|---|---|---|
| F1 | 1.1–1.5 Seguridad crítica (`/super-admin`, `/api/alerts`, `/api/health`, seeds, `/uploads`) | AUD-001/007/013/015/023 | [x] | `83f72d5, 48eb2ff, 8d9d19d, fda4aea, 41c721c` | — |
| F2 | 2.1–2.4 Dependencias, Node 22 LTS, CI gate, `@prisma/config` | AUD-003/016/022/027 | [x] | `70d38bb, 299a9d9, db37fd0, e4fde71` | Disparo manual GitHub Actions (`2.3`) |
| F3 | 3.1–3.4 Soft-delete ejercicio, duplicados, login sin ficha, rollback `MissionBuilder` | AUD-006/010/011/021 | [x] | `20c7d10, e65e020, 20a64c9, da68b8c` | — |
| F4 | 4.0–4.4 Reproducción, avatares `?v=`+`ETag`, `lib/revalidate.ts`, sync props, `check-revalidate` | AUD-004/005 | [x] | `a1bfae2, 119318e, 04d3ec9` | Verificado en `exercises-live.spec.ts` (`60da560`) |
| F5 | 5.1–5.5 `not-found`/`loading`, a11y/contraste/motion, errores ES, SW `v2` + logout, deshacer | AUD-014/019/020/026 | [x] | `c3bdcb0, 9b853fa, d0ade0f, ebf55f3` | Lector de pantalla manual (`5.2`) |
| F6 | 6.1–6.5 Higiene git, E2E + job CI, `console.log`/`TODO`, `LICENSE`, `README.md` | AUD-017/018/025/029 | [x] | `e4a04f1, 8193cd8, c3dd17b, 6572242, 97a21cf, 98f6c2d, 60da560` | E2E `5/5` verde local; falta correr en GitHub Actions |
| F7 | 7.1 Medición Lighthouse móvil (`docs/perf/RESUMEN.md`) | AUD-028 | [x] | `c3a3e19` | Medición final en dominio staging/prod si aplica |
| F7 | 7.2–7.3 CSP prod sin `localhost`/`unsafe-eval` y cabeceras únicas en Caddy | AUD-012/024 | [x] | `abfdda8, cb5d27a` | `curl -sI` OK en `:8080`; revisar 1 aviso CSP `eval` en `/dashboard/members` |
| F8 | 8.1–8.4 Volumen `uploads`, etapa `migrator`, `backup-vps-cron.sh`, un solo `Dockerfile`, `ALLOWED_ORIGINS` opcional | AUD-002/008/009/016 | [x] | `1dbbef8, fb1d052, 67adf1d, 9e10a1d, d370da3` | Docker local `healthy` (aplica también a staging/prod VPS); falta `8.3` cron + restore drill en VPS |
| F8 | 8.5 Endurecer VPS real (`setup-prod.sh`, `prod.env` 600, UFW/SSH) | — | [ ] | `1ac76cc` | Ejecutar en VPS Ubuntu |
| F8 | 8.6 DNS y certificado TLS (`prismapatin.cl`) | — | [ ] | — | `curl -I http://prismapatin.cl` → 308 + HTTPS |
| F9 | 9.1 Verificación offline completa + lockfile `mysql2@^3.27.0` | todos | [x] | `a46fd44` | — |
| F9 | Checklists go-live (7) y post-despliegue (6) | todos | [ ] | — | Validar en staging y producción |

## Pendientes de runtime (no código)
- 7.2 (opcional/higiene CSP): investigar probe `script-src: eval` detectado en `/dashboard/members` (sin error en UI)
- 8.3 `scripts/backup-vps-cron.sh` + restore drill en BD limpia del VPS
- 8.5/8.6 `scripts/setup-prod.sh` + DNS/TLS (`prismapatin.cl`) y redirect HTTP→HTTPS
- F9 checklists go-live y post-despliegue en staging y producción

## Verificaciones en verde (`a46fd44` + runtime local `60da560`, `d370da3`)
- `npm ci`; `npm audit --omit=dev --audit-level=high` (exit 0; 0 critical, 0 high); `npm run db:generate`; `npm run typecheck`; `npm run lint`; `node scripts/check-revalidate.mjs`; `npm test -w @repo/web` (env/health 5 passed; suite completa 71 archivos/307 tests en `a46fd44`); `npm run build` (Next.js 15.5.31)
- `npm run db:deploy` + `npm run test:e2e`: **5 passed** (`auth`, `dashboard`, `exercises-live`, `missions`)
- Docker local (`docker-compose.prod.yml` + `compose.local.yml`, `d370da3`): `web:local-runner` **Up (healthy)**, `/api/health` → `200 {"database":"ok","status":"ok"}`, `Ready in 418ms` sin `ALLOWED_ORIGINS` ni `truee`
- F8.1 persistencia `uploads`: avatar `image/webp` (`546` B, `sha256` idéntico) accesible `200` tras `--force-recreate web` (`401` sin sesión)
- F7.1 Lighthouse móvil (`docs/perf/`): `/` (Perf 100, LCP 1.02s, CLS 0), `/auth/login` (100, 0.73s, 0), `/dashboard` (100, 1.06s, 0), `/dashboard/members` (100, 0.92s, 0)
- 7.2/7.3 Caddy local (`:8080`): cabeceras únicas (`HSTS`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `nosniff`) y CSP sin `localhost` ni `'unsafe-eval'`
- A3 asistencia (verificado sin flujo de aprobación separado): el coach/admin/owner crea y edita filas directamente (`COACH`/`ADMIN`/`OWNER`) en `apps/web/components/links/AttendanceModal.tsx:64-73` → `apps/web/app/actions/attendance-actions.ts:29-84`; métricas en `apps/web/app/dashboard/attendance/page.tsx:14-162` (`selfCheckInAction` en `:86` sin UI conectada)

## Cómo continuar
- **Staging / VPS:** `Vamos a desplegar en staging/producción siguiendo docs/ESTADO_FASES.md: guíame paso a paso con setup-prod.sh (8.5), DNS/TLS (8.6), restore drill (8.3) y los checklists de F9.`
