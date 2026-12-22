#!/usr/bin/env bash
# scripts/backup-vps-cron.sh
# Respaldo diario en VPS (cron) para Docker Compose:
# 1) Dump PostgreSQL interno (-Fc) sin exponer el puerto 5432 al exterior.
# 2) Archivo comprimido del volumen de uploads (avatares, logos, evidencias).
# 3) Cifrado GPG AES-256 + copia local rotada (14 días) + subida opcional a S3.

set -euo pipefail

APP_DIR="${APP_DIR:-/opt/patinaje-prod}"
COMPOSE_FILE="${COMPOSE_FILE:-${APP_DIR}/docker-compose.prod.yml}"
ENV_FILE="${ENV_FILE:-${APP_DIR}/prod.env}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/patinaje}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "ERROR: No existe $ENV_FILE" >&2
  exit 1
fi

set -a
# shellcheck source=/dev/null
source "$ENV_FILE"
set +a

if [[ -z "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
  echo "ERROR: BACKUP_ENCRYPTION_KEY no está definida en $ENV_FILE" >&2
  exit 1
fi

POSTGRES_DB="${POSTGRES_DB:-patinaje_prod}"
POSTGRES_USER="${POSTGRES_USER:-patinaje_prod}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
TEMP_DIR=$(mktemp -d)
trap 'rm -rf "$TEMP_DIR"' EXIT

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

DB_RAW="${TEMP_DIR}/db_${TIMESTAMP}.dump"
DB_ENC="${BACKUP_DIR}/db_${TIMESTAMP}.dump.gpg"
UPLOADS_RAW="${TEMP_DIR}/uploads_${TIMESTAMP}.tar.gz"
UPLOADS_ENC="${BACKUP_DIR}/uploads_${TIMESTAMP}.tar.gz.gpg"

echo "==> [${TIMESTAMP}] Generando dump PostgreSQL..."
docker compose -f "$COMPOSE_FILE" exec -T db \
  pg_dump -Fc -U "$POSTGRES_USER" "$POSTGRES_DB" > "$DB_RAW"

echo "==> [${TIMESTAMP}] Empaquetando /uploads desde volumen..."
docker compose -f "$COMPOSE_FILE" exec -T web \
  tar -czf - -C /app/apps/web/public uploads > "$UPLOADS_RAW"

echo "==> [${TIMESTAMP}] Cifrando artefactos con GPG AES-256..."
gpg --batch --yes --symmetric --cipher-algo AES256 \
  --passphrase "$BACKUP_ENCRYPTION_KEY" -o "$DB_ENC" "$DB_RAW"
gpg --batch --yes --symmetric --cipher-algo AES256 \
  --passphrase "$BACKUP_ENCRYPTION_KEY" -o "$UPLOADS_ENC" "$UPLOADS_RAW"
chmod 600 "$DB_ENC" "$UPLOADS_ENC"

if [[ -n "${BACKUP_S3_BUCKET:-}" ]] && command -v aws >/dev/null 2>&1; then
  echo "==> [${TIMESTAMP}] Subiendo respaldos cifrados a ${BACKUP_S3_BUCKET}..."
  aws s3 cp "$DB_ENC" "${BACKUP_S3_BUCKET}/$(basename "$DB_ENC")" --only-show-errors
  aws s3 cp "$UPLOADS_ENC" "${BACKUP_S3_BUCKET}/$(basename "$UPLOADS_ENC")" --only-show-errors
fi

echo "==> [${TIMESTAMP}] Rotando respaldos locales (> ${RETENTION_DAYS} días)..."
find "$BACKUP_DIR" -type f -name "*.gpg" -mtime +"$RETENTION_DAYS" -delete

echo "==> Backup completado: $(basename "$DB_ENC"), $(basename "$UPLOADS_ENC")"
