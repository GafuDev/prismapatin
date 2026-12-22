# Estado de fases — Prisma Patín
Commit actual: `a46fd44` | Fecha: `2026-12-22` | Fuente: roadmap_despliegue.md + Readme_auditoria.md

| Fase | Tarea | Hallazgo | Estado | Commit | Pendiente de verificación |
|---|---|---|---|---|---|
| F1 | 1.1–1.5 Seguridad crítica (`/super-admin`, `/api/alerts`, `/api/health`, seeds, `/uploads`) | AUD-001/007/013/015/023 | [x] | `83f72d5, 48eb2ff, 8d9d19d, fda4aea, 41c721c` | — |
| F2 | 2.1–2.4 Dependencias, Node 22 LTS, CI gate, `@prisma/config` | AUD-003/016/022/027 | [x] | `70d38bb, 299a9d9, db37fd0, e4fde71` | Disparo manual GitHub Actions (`2.3`) |
| F3 | 3.1–3.4 Soft-delete ejercicio, duplicados, login sin ficha, rollback `MissionBuilder` | AUD-006/010/011/021 | [x] | `20c7d10, e65e020, 20a64c9, da68b8c` | — |
| F4 | 4.0–4.4 Reproducción, avatares `?v=`+`ETag`, `lib/revalidate.ts`, sync props, `check-revalidate` | AUD-004/005 | [x] | `a1bfae2, 119318e, 04d3ec9` | Re-test browser E2E tras fix (Docker caído) |
| F5 | 5.1–5.5 `not-found`/`loading`, a11y/contraste/motion, errores ES, SW `v2` + logout, deshacer | AUD-014/019/020/026 | [x] | `c3bdcb0, 9b853fa, d0ade0f, ebf55f3` | Contraste visual y lector en navegador (`5.2`) |
| F6 | 6.1–6.5 Higiene git, E2E + job CI, `console.log`/`TODO`, `LICENSE`, `README.md` | AUD-017/018/025/029 | [x] | `e4a04f1, 8193cd8, c3dd17b, 6572242, 97a21cf` | E2E contra Postgres activo (`6.2`) |
| F7 | 7.1 Medición Lighthouse móvil | AUD-028 | [ ] | — | Ejecutar con BD/servidor (`npm run start`) |
| F7 | 7.2–7.3 CSP prod sin `localhost`/`unsafe-eval` y cabeceras únicas en Caddy | AUD-012/024 | [x] | `abfdda8, cb5d27a` | Consola CSP y `curl -sI` en staging |
| F8 | 8.1–8.4 Volumen `uploads`, etapa `migrator`, `backup-vps-cron.sh`, un solo `Dockerfile` | AUD-002/008/009/016 | [x] | `1dbbef8, fb1d052, 67adf1d, 9e10a1d` | `docker build`, recreate `web` y restore drill |
| F8 | 8.5 Endurecer VPS real (`setup-prod.sh`, `prod.env` 600, UFW/SSH) | — | [ ] | `1ac76cc` | Ejecutar en VPS Ubuntu |
| F8 | 8.6 DNS y certificado TLS (`prismapatin.cl`) | — | [ ] | — | `curl -I http://prismapatin.cl` → 308 + HTTPS |
| F9 | 9.1 Verificación offline completa + lockfile `mysql2@^3.27.0` | todos | [x] | `a46fd44` | — |
| F9 | Checklists go-live (7) y post-despliegue (6) | todos | [ ] | — | Validar en staging y producción |

## Pendientes de runtime (no código)
- F6.2 E2E con Postgres activo: `E2E_ADMIN_PASSWORD=<clave> npm run test:e2e`
- F7.1 Lighthouse móvil: `/`, `/auth/login`, `/dashboard`, `/dashboard/members` (`LCP < 2.5s`, `CLS < 0.1`)
- Docker build targets `runner` y `migrator` (`apps/web/Dockerfile`)
- 8.1 persistencia `uploads` tras `docker compose up -d --force-recreate web`
- 7.2/7.3 cabeceras y CSP con `curl -sI` en staging
- 8.3 `scripts/backup-vps-cron.sh` + restore drill en BD limpia
- 8.5/8.6 `scripts/setup-prod.sh` + DNS/TLS (`prismapatin.cl`)
- F9 checklists go-live y post-despliegue

## Verificaciones en verde (`a46fd44`)
- `npm ci` (exit 0)
- `npm audit --omit=dev --audit-level=high` (exit 0; 0 critical, 0 high; 3 moderate documentadas)
- `npm run db:generate` (exit 0; Prisma Client v7.10.1)
- `npm run typecheck` (exit 0; 6 workspaces)
- `npm run lint` (exit 0; `eslint .`)
- `node scripts/check-revalidate.mjs` (exit 0; 30 archivos de acciones verificados)
- `npm test -w @repo/web` (71 archivos/307 tests pasaron; 1 archivo/3 tests omitidos en `backup-restore.test.ts`)
- `npm run build` (exit 0; Next.js 15.5.31)

## Cómo continuar
- **Runtime local (con Docker Desktop activo):** `Ya levanté Docker Desktop/PostgreSQL. Ejecuta F6.2 (test:e2e), docker build de runner/migrator, F8.1 (persistencia uploads) y F7.1 (Lighthouse móvil), y actualiza docs/ESTADO_FASES.md y roadmap_despliegue.md.`
- **Staging / VPS:** `Vamos a desplegar en staging/producción siguiendo docs/ESTADO_FASES.md: guíame paso a paso con setup-prod.sh (8.5), DNS/TLS (8.6), curl -sI (7.2/7.3), restore drill (8.3) y los checklists de F9.`
