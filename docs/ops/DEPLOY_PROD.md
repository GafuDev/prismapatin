# Runbook de Despliegue — Entorno Producción (VPS Hetzner)

Este documento describe la arquitectura, configuración, protocolo de despliegue y estrategias de **rollback** para el entorno productivo de **Prisma Patín**.

---

## 1. Arquitectura y Hardening

- **Servidor:** Hetzner Cloud CPX21 / CX22 (3 vCPU AMD, 4 GB RAM, 80 GB NVMe).
- **Dominio:** `prismapatin.cl` (SSL administrado automáticamente por Caddy con Let's Encrypt / ZeroSSL).
- **Aislamiento de Red:** Red interna Docker (`prod_network`). El puerto PostgreSQL (5432) **no está expuesto** al exterior.
- **Políticas de Seguridad:**
  - Contenedores con `security_opt: no-new-privileges:true`.
  - Contenedor web con capacidades Linux recortadas (`cap_drop: ALL`, `cap_add: NET_BIND_SERVICE`).
  - Recursos acotados por Docker deploy limits (evita agotamiento de memoria del host).
  - Firewall UFW: Solo puertos 22 (SSH), 80 (HTTP) y 443 (HTTPS) autorizados.
  - Fail2ban activo para mitigar ataques de fuerza bruta por SSH.

---

## 2. Aprovisionamiento Inicial del VPS

### Paso 2.1: Crear servidor en Hetzner Cloud
1. Crear proyecto `prisma-patin-production`.
2. Crear servidor:
   - **Ubicación:** Falkenstein / Nuremberg (o Ashburn si el público es LATAM).
   - **Imagen:** Ubuntu 24.04 LTS.
   - **Tipo:** CPX21 (3 vCPU, 4 GB RAM).
   - **SSH Key:** Clave pública del equipo de infraestructura.
   - **Nombre:** `vps-patinaje-prod`.
3. Configurar registros DNS del dominio `prismapatin.cl` y `@` apuntando a la IP pública del VPS.

### Paso 2.2: Ejecutar script de setup inicial
Conéctate como `root` al servidor y ejecuta:
```bash
ssh root@<IP_PROD_VPS>

curl -fsSL https://raw.githubusercontent.com/patinaje/patinaje/main/scripts/setup-prod.sh -o setup-prod.sh
chmod +x setup-prod.sh
./setup-prod.sh
```

El script configurará:
- Docker Engine oficial y Docker Compose.
- Usuario `deploy` sin contraseña con acceso SSH y permisos de Docker.
- Reglas UFW y hardening de kernel (sysctl rp_filter, syncookies).
- Configuración de Fail2ban.
- Directorio de producción `/opt/patinaje-prod`.

---

## 3. Configuración de Secretos en GitHub y Servidor

### Secretos requeridos en GitHub Repository Secrets:
- `PROD_SSH_HOST`: Dirección IP pública del servidor de producción.
- `PROD_SSH_USER`: `deploy`
- `PROD_SSH_KEY`: Clave privada SSH correspondiente a la autorizada en el servidor.
- `PROD_SSH_PORT`: `22`
- `GHCR_PAT`: GitHub Personal Access Token con permisos `read:packages`.

### Configuración de `prod.env` en el servidor:
Conéctate como usuario `deploy`:
```bash
ssh deploy@<IP_PROD_VPS>
cd /opt/patinaje-prod
git clone https://github.com/patinaje/patinaje.git .
cp prod.env.example prod.env
nano prod.env
```
Completa las variables obligatorias especificadas en `prod.env.example`.

---

## 4. Despliegue Automatizado (Recomendado)

El despliegue a producción se realiza mediante GitHub Actions con doble confirmación humana:

1. Ve a la pestaña **Actions** en GitHub.
2. Selecciona el workflow **Deploy Production**.
3. Haz clic en **Run workflow**.
4. En el campo de confirmación, escribe obligatoriamente: `production`.
5. Selecciona si se deben ejecutar migraciones de base de datos (`true` por defecto).
6. Haz clic en **Run workflow**.

El pipeline compilará la imagen, la publicará en GHCR, se conectará al VPS, actualizará el contenedor y ejecutará un smoke test automático sobre `/api/health`.

---

## 5. Despliegue Manual de Emergencia

Si GitHub Actions no estuviera disponible:
```bash
ssh deploy@<IP_PROD_VPS>
cd /opt/patinaje-prod

# 1. Autenticación con GHCR
echo "<GHCR_PAT>" | docker login ghcr.io -u <GITHUB_USER> --password-stdin

# 2. Descargar imagen
docker compose -f docker-compose.prod.yml pull web

# 3. Aplicar migraciones
docker compose -f docker-compose.prod.yml run --rm web npx prisma migrate deploy --schema=packages/db/prisma/schema.prisma

# 4. Levantar servicios
docker compose -f docker-compose.prod.yml up -d --remove-orphans

# 5. Verificar salud
docker compose -f docker-compose.prod.yml exec -T web wget -qO- http://localhost:3000/api/health
```

---

## 6. Estrategia de Rollback

### Escenario A: Fallo en arranque del contenedor o Healthcheck rojo
Si el nuevo contenedor no supera el healthcheck:
```bash
# 1. Volver a la imagen inmediatamente anterior
docker compose -f docker-compose.prod.yml down web
# 2. Levantar con el tag anterior conocido (ej. sha anterior)
PROD_IMAGE=ghcr.io/patinaje/patinaje-web:<SHA_PREVIO> docker compose -f docker-compose.prod.yml up -d web
```

### Escenario B: Bug crítico detectado post-deploy
1. Localiza el SHA del commit estable anterior en GitHub.
2. Ejecuta el workflow de despliegue o ejecuta manualmente:
   ```bash
   PROD_IMAGE=ghcr.io/patinaje/patinaje-web:<SHA_ESTABLE> docker compose -f docker-compose.prod.yml up -d web
   ```

### Escenario C: Fallo catastrófico de migración / corrupción de datos
1. Detener el servicio web para prevenir escrituras:
   ```bash
   docker compose -f docker-compose.prod.yml stop web
   ```
2. Restaurar el backup previo usando el script de restauración:
   ```bash
   ./scripts/restore-db.sh /backups/patinaje_prod_YYYYMMDD_HHMMSS.dump.gpg
   ```
3. Levantar la versión de código compatible con dicho backup:
   ```bash
   PROD_IMAGE=ghcr.io/patinaje/patinaje-web:<SHA_COMPATIBLE> docker compose -f docker-compose.prod.yml up -d web
   ```
4. Verificar salud del sistema:
   ```bash
   curl -I https://prismapatin.cl/api/health
   ```

