#!/usr/bin/env bash
# scripts/backup-db.sh
# Realiza backup de PostgreSQL en formato custom (-Fc), cifra con AES-256 y sube a S3.

set -euo pipefail

# Validar variables de entorno críticas
validate_env() {
  if [[ -z "${DATABASE_URL:-}" ]]; then
    echo "ERROR: DATABASE_URL no está definida." >&2
    exit 1
  fi
  if [[ -z "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
    echo "ERROR: BACKUP_ENCRYPTION_KEY no está definida." >&2
    exit 1
  fi
}

# Crear directorio temporal y registrar limpieza al salir
setup_temp_dir() {
  TEMP_DIR=$(mktemp -d)
  trap 'rm -rf "$TEMP_DIR"' EXIT
}

# Ejecutar pg_dump con formato comprimido custom
execute_dump() {
  local output_file="$1"
  echo "==> Generando dump de PostgreSQL..."
  pg_dump -Fc "$DATABASE_URL" -f "$output_file"
}

# Cifrar archivo utilizando GPG simétrico con AES-256
encrypt_backup() {
  local input_file="$1"
  local output_file="$2"
  echo "==> Cifrando backup con GPG (AES-256)..."
  gpg --batch --yes --symmetric --cipher-algo AES256 \
    --passphrase "$BACKUP_ENCRYPTION_KEY" \
    -o "$output_file" "$input_file"
}

# Subir archivo cifrado a AWS S3
upload_to_s3() {
  local file_path="$1"
  local s3_bucket="${BACKUP_S3_BUCKET:-s3://patinaje-db-backups}"
  local s3_target="${s3_bucket}/$(basename "$file_path")"
  echo "==> Subiendo archivo cifrado a ${s3_target}..."
  aws s3 cp "$file_path" "$s3_target" --only-show-errors
}

# Orquestador principal del proceso de backup
main() {
  validate_env
  setup_temp_dir

  local timestamp
  timestamp=$(date +"%Y%m%d_%H%M%S")
  local raw_dump="${TEMP_DIR}/backup_${timestamp}.dump"
  local enc_dump="${TEMP_DIR}/backup_${timestamp}.dump.gpg"

  execute_dump "$raw_dump"
  encrypt_backup "$raw_dump" "$enc_dump"
  upload_to_s3 "$enc_dump"

  echo "==> Backup completado y transferido exitosamente: backup_${timestamp}.dump.gpg"
}

main "$@"

