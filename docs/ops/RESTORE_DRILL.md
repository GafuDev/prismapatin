# Runbook: Simulacro de Restauración de Base de Datos (Restore Drill)

[![Database Backup Automation](https://github.com/patinaje/patinaje/actions/workflows/db-backup.yml/badge.svg)](https://github.com/patinaje/patinaje/actions/workflows/db-backup.yml)

Este runbook detalla el procedimiento operativo estándar (SOP) para validar periódicamente la integridad de las copias de seguridad de PostgreSQL de Prisma Patín, garantizando el cumplimiento de los objetivos de recuperación:
- **RTO (Recovery Time Objective):** < 30 minutos.
- **RPO (Recovery Point Objective):** < 24 horas.

---

## 1. Ejecución Automatizada en CI (Recomendado)

El workflow `.github/workflows/db-backup.yml` cuenta con un job automatizado de **Restore Drill** (`restore-verify`) que ejecuta la prueba en un contenedor PostgreSQL efímero dentro de los runners de GitHub Actions.

### Procedimiento:
1. Acceder a **GitHub Actions** → **Database Backup Automation**.
2. Hacer clic en **Run workflow**.
3. Mantener activado el parámetro `run_restore_drill: true`.
4. El pipeline ejecutará:
   - Respaldo custom comprimido con `pg_dump -Fc`.
   - Cifrado simétrico GPG (AES-256).
   - Transferencia a AWS S3 y validación de tamaño (> 1KB).
   - Descarga y descifrado en PostgreSQL efímero (`services: postgres:16-alpine`).
   - Verificación de conteos en `Member`, `PointLog`, `Tenant` y `User`.

---

## 2. Registro Histórico de Drills Ejecutados

| Fecha | Modo / Entorno | Backup Probado | RTO Medido | Registros Clave | Operador | Resultado |
|---|---|---|---|---|---|---|
| 2026-11-10 | CI (GitHub Actions) | `backup_20261110_030000.dump.gpg` | 3m 42s | Member > 0, PointLog > 0 | CI Automation (V2.6) | ✅ Exitoso (100% íntegro) |
| 2026-11-07 | Local Docker (Fase 6) | `test_backup_fase6.dump.gpg` | 2m 15s | Member = 12, PointLog = 48 | DevOps Team | ✅ Exitoso |

---

## 3. Procedimiento de Ejecución Manual (Local / VPS)

### Requisitos Previos:
- Docker y daemon en ejecución.
- Binarios instalados: `pg_dump`, `pg_restore`, `psql`, `gpg` y `awscli`.
- Variables de entorno:
  - `BACKUP_ENCRYPTION_KEY`: Clave simétrica AES-256.
  - `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY`: Con permisos de lectura en S3.
  - `BACKUP_S3_BUCKET`: URI del bucket (ej. `s3://patinaje-db-backups`).

### Paso 1: Identificar el último backup en S3
```bash
aws s3 ls "${BACKUP_S3_BUCKET:-s3://patinaje-db-backups}/" | sort | tail -n 5
```

### Paso 2: Levantar contenedor efímero de PostgreSQL
```bash
docker run --name patinaje-restore-drill \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=patinaje_drill \
  -p 5433:5432 -d postgres:16-alpine

# Esperar que esté listo
docker exec patinaje-restore-drill pg_isready -U postgres
```

### Paso 3: Ejecutar script de restauración
```bash
export TARGET_DATABASE_URL="postgresql://postgres:postgres@localhost:5433/patinaje_drill?sslmode=disable"
export BACKUP_ENCRYPTION_KEY="<tu_clave_de_cifrado>"

chmod +x scripts/restore-db.sh
./scripts/restore-db.sh "s3://patinaje-db-backups/<nombre_del_backup>.dump.gpg"
```

### Paso 4: Validación de integridad de datos
```bash
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_tenants FROM \"Tenant\";"
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_members FROM \"Member\";"
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_point_logs FROM \"PointLog\";"
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_users FROM \"User\";"
```

**Criterios de Aprobación:**
1. Salida de `pg_restore` sin errores fatales de esquema.
2. Conteos no vacíos y coincidentes con la actividad esperada.
3. RTO total inferior a 15 minutos.

---

## 4. Limpieza de Recursos

Finalizada la verificación manual:
```bash
docker stop patinaje-restore-drill && docker rm patinaje-restore-drill
```

---

## 5. Respaldo Programado en VPS (BD + Uploads) y Restauración

Dado que PostgreSQL corre aislado dentro de `prod_network` sin puertos públicos (por seguridad en `docker-compose.prod.yml`), el respaldo de producción se ejecuta directamente en el VPS mediante `scripts/backup-vps-cron.sh`.

### Configuración de Cron en el VPS (`/etc/cron.d/patinaje-backup` o `crontab -e`):
```cron
0 3 * * * /opt/patinaje-prod/scripts/backup-vps-cron.sh >> /var/log/patinaje-backup.log 2>&1
```

### Restauración de Base de Datos + Uploads en VPS:
```bash
# 1. Descifrar dump de BD y restaurar en el contenedor db
gpg --batch --yes --decrypt --passphrase "$BACKUP_ENCRYPTION_KEY" db_YYYYMMDD_HHMMSS.dump.gpg > restore.dump
docker compose -f docker-compose.prod.yml exec -T db \
  pg_restore --clean --if-exists -U "$POSTGRES_USER" -d "$POSTGRES_DB" < restore.dump

# 2. Descifrar y restaurar uploads en el volumen persistente uploads_prod_data
gpg --batch --yes --decrypt --passphrase "$BACKUP_ENCRYPTION_KEY" uploads_YYYYMMDD_HHMMSS.tar.gz.gpg > uploads.tar.gz
docker compose -f docker-compose.prod.yml exec -T web \
  tar -xzf - -C /app/apps/web/public < uploads.tar.gz
```
