#!/usr/bin/env bash
# scripts/restore-db.sh
# Descarga backup de S3 (o lee local), descifra con AES-256 y restaura en PostgreSQL.

set -euo pipefail

# Validar parámetros y variables de entorno
validate_params() {
  SOURCE_FILE="${1:-${BACKUP_FILE:-}}"
  if [[ -z "$SOURCE_FILE" ]]; then
    echo "Uso: $0 <s3://bucket/archivo.gpg | /ruta/local/archivo.gpg>" >&2
    exit 1
  fi
  if [[ -z "${TARGET_DATABASE_URL:-}" ]]; then
    echo "ERROR: TARGET_DATABASE_URL no está definida." >&2
    exit 1
  fi
  if [[ -z "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
    echo "ERROR: BACKUP_ENCRYPTION_KEY no está definida." >&2
    exit 1
  fi
}

# Configurar directorio temporal de trabajo
setup_temp_dir() {
  TEMP_DIR=$(mktemp -d)
  trap 'rm -rf "$TEMP_DIR"' EXIT
}

# Obtener archivo cifrado (desde S3 o copia local)
fetch_backup_file() {
  local target="$1"
  if [[ "$SOURCE_FILE" =~ ^s3:// ]]; then
    echo "==> Descargando backup desde S3..."
    aws s3 cp "$SOURCE_FILE" "$target" --only-show-errors
  else
    echo "==> Utilizando archivo de backup local..."
    cp "$SOURCE_FILE" "$target"
  fi
}

# Descifrar backup con GPG
decrypt_backup() {
  local enc_file="$1"
  local dec_file="$2"
  echo "==> Descifrando backup con GPG..."
  gpg --batch --yes --decrypt \
    --passphrase "$BACKUP_ENCRYPTION_KEY" \
    -o "$dec_file" "$enc_file"
}

# Restaurar datos en la base de datos destino con pg_restore
execute_restore() {
  local dump_file="$1"
  echo "==> Restaurando base de datos en destino..."
  pg_restore --clean --if-exists --no-owner --no-privileges \
    -d "$TARGET_DATABASE_URL" "$dump_file"
}

# Orquestador del procedimiento de restauración
main() {
  validate_params "$@"
  setup_temp_dir

  local local_enc="${TEMP_DIR}/downloaded.dump.gpg"
  local local_dec="${TEMP_DIR}/restored.dump"

  fetch_backup_file "$local_enc"
  decrypt_backup "$local_enc" "$local_dec"
  execute_restore "$local_dec"

  echo "==> Restauración completada exitosamente desde $SOURCE_FILE"
}

main "$@"

