# Runbook: Simulacro de Restauración de Base de Datos (Restore Drill)

Este runbook detalla el procedimiento operativo estándar (SOP) para validar periódicamente la integridad de las copias de seguridad de PostgreSQL de Prisma Patín y asegurar el cumplimiento del RTO (Recovery Time Objective < 30 minutos) y RPO (Recovery Point Objective < 24 horas).

---

## 1. Requisitos Previos

Antes de iniciar el simulacro, asegúrese de contar con:
- Docker instalado y servicio daemon en ejecución.
- Clientes de línea de comandos: `pg_dump`, `pg_restore`, `psql`, `gpg` y `aws-cli`.
- Variables de entorno cargadas:
  - `BACKUP_ENCRYPTION_KEY`: Clave simétrica AES-256 de cifrado.
  - `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` con permisos de lectura sobre el bucket de backups.
  - `BACKUP_S3_BUCKET`: URI del bucket (ej. `s3://patinaje-db-backups`).

---

## 2. Paso a Paso del Simulacro

### Paso 1: Identificar el último backup disponible

Listar los últimos artefactos generados en S3:
```bash
aws s3 ls ${BACKUP_S3_BUCKET}/ | sort | tail -n 5
```
Seleccionar el archivo más reciente (ej. `s3://patinaje-db-backups/backup_20261107_030000.dump.gpg`).

### Paso 2: Levantar una instancia PostgreSQL efímera en Docker

Iniciar un contenedor aislado para no afectar el entorno de producción o staging:
```bash
docker run --name patinaje-restore-drill \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=patinaje_drill \
  -p 5433:5432 -d postgres:16-alpine
```

Esperar hasta que PostgreSQL acepte conexiones:
```bash
docker exec patinaje-restore-drill pg_isready -U postgres
```

### Paso 3: Ejecutar el script de restauración

Configurar la URL de destino apuntando al puerto expuesto de la base de datos efímera:
```bash
export TARGET_DATABASE_URL="postgresql://postgres:postgres@localhost:5433/patinaje_drill?sslmode=disable"
chmod +x scripts/restore-db.sh
./scripts/restore-db.sh "s3://patinaje-db-backups/backup_20261107_030000.dump.gpg"
```

### Paso 4: Verificación de Integridad y Consistencia

Conectarse a la base de datos restaurada y validar registros esenciales:

```bash
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_tenants FROM \"Tenant\";"
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_members FROM \"Member\";"
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_point_logs FROM \"PointLog\";"
psql "$TARGET_DATABASE_URL" -c "SELECT count(*) AS total_users FROM \"User\";"
```

**Criterios de Éxito:**
1. No se produjeron errores fatales durante `pg_restore`.
2. Las tablas `Tenant`, `Member` y `PointLog` contienen registros consistentes con la última actividad registrada.
3. El tiempo total transcurrido es inferior a 15 minutos.

---

## 3. Limpieza de Recursos

Finalizada la verificación, detener y eliminar el contenedor efímero:
```bash
docker stop patinaje-restore-drill && docker rm patinaje-restore-drill
```

---

## 4. Registro de Auditoría

Documentar la ejecución del simulacro registrando:
- Fecha y hora del simulacro.
- Nombre del archivo de backup probado.
- Tiempo total de recuperación (RTO medido).
- Resultado (Exitoso / Con Observaciones / Fallido).
- Firma del operador responsable.

