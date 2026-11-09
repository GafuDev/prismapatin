# Runbook de Despliegue — Entorno Staging (VPS Hetzner)

Este documento detalla el procedimiento completo para aprovisionar, configurar y desplegar el entorno de Staging de **Prisma Patín** en un VPS Hetzner Cloud (CX11 / CX22).

---

## 1. Especificaciones de Infraestructura

- **Proveedor:** Hetzner Cloud
- **Tipo de Servidor:** CX11 o CX22 (1–2 vCPU, 2–4 GB RAM, 20–40 GB SSD)
- **Sistema Operativo:** Ubuntu 24.04 LTS (x86_64)
- **Dominio:** `staging.prismapatin.cl`
- **Seguridad perimetral:** UFW activo (puertos 22, 80, 443 únicamente)
- **Acceso Web:** Protegido con Caddy HTTP Basic Auth
- **Directorio de despliegue:** `/opt/patinaje-staging`
- **Usuario de servicio:** `deploy` (miembro del grupo `docker`)

---

## 2. Aprovisionamiento Inicial del VPS

### Paso 2.1: Crear servidor en Hetzner Cloud Console
1. Acceder a [Hetzner Cloud Console](https://console.hetzner.cloud/).
2. Crear un nuevo proyecto: `prisma-patin-staging`.
3. Crear servidor:
   - **Location:** Ashburn o Falkenstein (según latencia preferida).
   - **Image:** Ubuntu 24.04.
   - **Type:** CX11 o CX22.
   - **SSH Key:** Agregar tu clave pública SSH.
   - **Name:** `vps-patinaje-staging`.
4. Copiar la dirección IPv4 pública asignada (ej. `203.0.113.10`).

### Paso 2.2: Configurar registros DNS
En el proveedor de DNS del dominio (Cloudflare, Nic Chile o Route53):
- Crear un registro tipo `A`:
  - **Host:** `staging` (para `staging.prismapatin.cl`).
  - **Valor:** `<IP_DEL_VPS>`.
  - **TTL:** 300 segundos.

---

## 3. Bootstrap del Servidor con Script Automatizado

Conéctate como `root` al servidor por SSH y ejecuta el script de setup:

```bash
# 1. Conexión inicial como root
ssh root@<IP_DEL_VPS>

# 2. Descargar o transferir setup-staging.sh
curl -fsSL https://raw.githubusercontent.com/patinaje/patinaje/main/scripts/setup-staging.sh -o setup-staging.sh
chmod +x setup-staging.sh

# 3. Ejecutar setup idempotente
./setup-staging.sh
```

El script configurará:
- Actualización de paquetes de Ubuntu.
- Instalación de Docker CE y plugin de Docker Compose.
- Creación del usuario `deploy` con permisos Docker y SSH configurado.
- Firewall UFW configurado (bloqueo total salvo 22, 80, 443).
- Creación de `/opt/patinaje-staging` con permisos correctos.

---

## 4. Configuración de la Aplicación en Staging

### Paso 4.1: Conectar con usuario `deploy`
```bash
ssh deploy@<IP_DEL_VPS>
cd /opt/patinaje-staging
```

### Paso 4.2: Clonar el repositorio
```bash
git clone https://github.com/patinaje/patinaje.git .
git checkout staging
```

### Paso 4.3: Generar credenciales de Basic Auth para Caddy
Caddy protege staging con autenticación básica. Genera el hash bcrypt:
```bash
# Ejecutar Caddy temporalmente para generar el hash bcrypt de la contraseña elegida
docker run --rm caddy:2-alpine caddy hash-password --plaintext "TuContrasenaSeguraDeStaging"
```
Copia el hash generado (empieza con `$2a$14$...`).

### Paso 4.4: Crear y poblar `staging.env`
```bash
cp staging.env.example staging.env
nano staging.env
```

Completa las variables obligatorias:
- `POSTGRES_PASSWORD`: contraseña segura para Postgres.
- `DATABASE_URL`: `postgresql://patinaje_staging:<PASSWORD>@db:5432/patinaje_staging?schema=public`
- `NEXTAUTH_SECRET`: genera con `openssl rand -hex 32`.
- `NEXTAUTH_URL`: `https://staging.prismapatin.cl`
- `BASIC_AUTH_HASH`: el hash bcrypt generado en el paso anterior.
- `ENCRYPTION_KEY`: 64 caracteres hex (`openssl rand -hex 32`).
- `SENTRY_DSN`, `UPSTASH_REDIS_*`, `RESEND_*`: según configuración de staging.

---

## 5. Primer Despliegue Limpio

```bash
# 1. Autenticarse contra GitHub Container Registry (GHCR)
echo "<TU_GITHUB_PAT_LECTURA>" | docker login ghcr.io -u <TU_USUARIO_GITHUB> --password-stdin

# 2. Descargar la imagen de staging
docker compose -f docker-compose.staging.yml pull web

# 3. Iniciar el servicio de base de datos
docker compose -f docker-compose.staging.yml up -d db

# 4. Esperar que PostgreSQL esté saludable
docker compose -f docker-compose.staging.yml ps db

# 5. Aplicar migraciones iniciales de Prisma
docker compose -f docker-compose.staging.yml run --rm web npx prisma migrate deploy --schema=packages/db/prisma/schema.prisma

# 6. Levantar todo el stack en modo background
docker compose -f docker-compose.staging.yml up -d --remove-orphans

# 7. Verificar estado de los contenedores
docker compose -f docker-compose.staging.yml ps
```

---

## 6. Verificación de Funcionamiento

1. **Prueba de Caddy y SSL:**
   ```bash
   curl -I https://staging.prismapatin.cl
   # Debe responder 401 Unauthorized (requiere Basic Auth)
   ```
2. **Prueba de Healthcheck con Basic Auth:**
   ```bash
   curl -u admin:TuContrasenaSeguraDeStaging https://staging.prismapatin.cl/api/health
   # Debe responder HTTP 200: {"status":"ok","timestamp":...}
   ```
3. **Revisión de logs:**
   ```bash
   docker compose -f docker-compose.staging.yml logs -f --tail=100
   ```

---

## 7. Despliegues Continuos Posteriores

El workflow `.github/workflows/deploy-staging.yml` se disparará automáticamente en cada push a la rama `staging`, conectándose vía SSH al VPS para actualizar la imagen y correr migraciones.

