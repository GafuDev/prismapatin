# CI/CD — Prisma Patín

## Workflows (`.github/workflows/`)
| Archivo | Trigger | Propósito |
|---|---|---|
| `ci.yml` | `push`/`PR` (`main`, `develop`), `workflow_call` | Node 22: `typecheck`, `lint`, `check-revalidate`, `prisma validate`, `check-audit`, Vitest, `next build` + Docker smoke, Playwright E2E (Postgres 16) |
| `deploy-prod.yml` | `workflow_dispatch` (`confirm_env=production`, `run_migrations=true`) | Exige CI verde en SHA (`verify-ci`), publica `web`+`migrator` en GHCR, migra BD, `up -d`, smoke `/api/health` con rollback y `migrate status` |
| `deploy-staging.yml` | `push` (`staging`), `workflow_dispatch` | Publica `web:staging`+`migrator:staging`, migra y reinicia `/opt/patinaje-staging` |
| `db-backup.yml` | `schedule` (`0 3 * * *`), `workflow_dispatch` | Backup GPG+S3 + `restore-verify` para BD externa; en VPS usar `scripts/backup-vps-cron.sh` |

## Environments y Secrets (solo nombres)
- **Environment `production` (`deploy-prod.yml`):** `PROD_SSH_HOST`, `PROD_SSH_USER`, `PROD_SSH_PORT`, `PROD_SSH_KEY` (+ `GITHUB_TOKEN` automático).
- **Staging (`deploy-staging.yml`):** `STAGING_SSH_HOST`, `STAGING_SSH_USER`, `STAGING_SSH_PORT`, `STAGING_SSH_KEY`, `GHCR_PAT`.
- **Backup remoto (`db-backup.yml`):** `DATABASE_URL`, `BACKUP_ENCRYPTION_KEY`, `BACKUP_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.

## Comandos `gh` y disparo de deploy
```bash
gh run list -b main -L 5                                         # Últimas runs en main
gh secret set PROD_SSH_HOST --env production                     # Repetir para USER/PORT/KEY
gh workflow run deploy-prod.yml -f confirm_env=production -f run_migrations=true
gh run watch                                                     # Seguir deploy en vivo
```

## Troubleshooting rápido
- **`verify-ci` bloquea deploy:** espera a que `ci.yml` termine en verde para el `HEAD` SHA de `main` o relanza CI sobre ese commit.
- **`prod.env missing`:** crea `/opt/patinaje-prod/prod.env` (`chmod 600`) desde `prod.env.example` antes de disparar `deploy-prod.yml`.
- **Smoke test falla (`503`/timeout):** `deploy-prod.yml` revierte al tag `:rollback-<ts>`; revisa `docker compose -f docker-compose.prod.yml logs --tail=100 web`.
- **`db-backup.yml` falla en `schedule`:** esperado si no hay `DATABASE_URL` pública; el respaldo real del VPS corre por cron con `scripts/backup-vps-cron.sh`.
