# Patinaje App

Monorepo fullstack multi-tenant para una plataforma de patinaje con Next.js, Prisma, NextAuth y PostgreSQL.

## Requisitos

- Node.js 22+
- Docker y Docker Compose
- npm 10+

## Configuracion

1. Copia `.env.example` a `.env` para Docker o a `.env.local` para desarrollo local.
2. Ajusta `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` y `ALLOWED_ORIGINS`.
3. Instala dependencias con `npm install`.
4. Genera Prisma Client con `npm run db:generate`.

## Scripts

- `npm run dev`: inicia Next.js en modo desarrollo.
- `npm run build`: compila todos los workspaces.
- `npm run start`: inicia la app web compilada.
- `npm run lint`: ejecuta ESLint.
- `npm run typecheck`: valida TypeScript.
- `npm run backup:db`: genera un backup SQL con `pg_dump` desde el contenedor `db`.
- `npm run db:deploy`: aplica migraciones Prisma en produccion.
- `npm run db:migrate`: aplica migraciones Prisma en desarrollo.

## Docker

```bash
docker-compose up --build
```

El servicio `web` queda disponible en `http://localhost:3000` y PostgreSQL en `localhost:5432`. Docker Compose exige las variables del archivo `.env.example` para evitar secretos embebidos en el repositorio. El contenedor web ejecuta `prisma migrate deploy` antes de iniciar Next.js.

La imagen final usa dependencias de produccion y no copia `.env`. Para auth con cookies seguras en produccion, usa HTTPS; en `NODE_ENV=production` las cookies de sesion requieren transporte seguro.

## Variables de entorno

- `POSTGRES_DB`: nombre de base de datos usada por el contenedor PostgreSQL.
- `POSTGRES_USER`: usuario de PostgreSQL.
- `POSTGRES_PASSWORD`: password de PostgreSQL, obligatorio y no versionado.
- `DATABASE_URL`: URL PostgreSQL usada por Prisma.
- `NEXTAUTH_SECRET`: secreto de NextAuth, minimo 32 caracteres.
- `NEXTAUTH_URL`: origen principal permitido, por ejemplo `http://localhost:3000`.
- `ALLOWED_ORIGINS`: lista separada por comas para CORS, sin usar `*`.

## Arquitectura

- `apps/web`: aplicacion Next.js con App Router, paginas publicas, dashboard protegido, middleware de seguridad y API routes.
- `packages/db`: Prisma schema, Prisma Client singleton y acceso centralizado a base de datos.
- `packages/auth`: NextAuth credentials, JWT, `tenantId`, `role` y rate limit basico por IP.
- `packages/types`: tipos compartidos entre API, auth y UI.
- `packages/logger`: logger JSON para salida estructurada en stdout/stderr y Docker.

## Endpoints

- `GET /api/health`: retorna estado de la app y disponibilidad de base de datos.
- `GET /api/posts`: lista posts del tenant de la sesion.
- `POST /api/posts`: crea posts con `title`, `content` y `published`; `tenantId` y `authorId` salen de la sesion.
- `GET /api/posts/:id`: obtiene un post del tenant de la sesion.
- `PUT /api/posts/:id`: actualiza campos permitidos de un post del tenant de la sesion.
- `PATCH /api/posts/:id`: alias compatible para actualizacion parcial.
- `DELETE /api/posts/:id`: elimina un post del tenant de la sesion.

## Frontend Expansion (Glide UI)

Se ha implementado un sistema de diseño moderno y emocional denominado **Glide UI**, enfocado en una experiencia de usuario fluida y profesional.

### Avances Recientes:
- **Fase 1 — Footer Industrial**: Implementación de un Footer global robusto con 4 columnas (Marca, Navegación, Legal, Redes/Newsletter), fondo oscuro y enlaces centralizados.
- **Fase 2 — Rutas Base (Anti-404)**: Creación de las páginas principales (`/nosotros`, `/clases`, `/blog`, `/galeria`, `/contacto`) con una estructura consistente de Hero y Breadcrumbs.
- **Fase 5 — Motion Glide**: Experiencia fluida con animaciones de entrada y scroll-triggered mediante **Framer Motion**.
- **Sistema de Componentes**: Desarrollo de componentes reutilizables como `PageHero`, `CardBlog`, `CardProgreso`, `Header` y `MotionWrapper`.

## Seguridad

La aplicacion valida variables de entorno al iniciar, bloquea CORS desconocido, protege `/dashboard` y `/api/posts`, aplica headers de seguridad (HSTS, CSP, Permissions-Policy), limita payloads JSON, usa Prisma sin SQL raw y evita acceso cruzado con `getTenantFilter(session)`.

## Security considerations

- Auth segura: NextAuth usa cookies `httpOnly`, `sameSite=strict`, `secure` en produccion y sesiones JWT con `maxAge` definido.
- Rate limiting: middleware en memoria limita `/api/posts` y `/api/auth/*` por IP + endpoint a 20 requests/min.
- CSP: `default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'`.
- Multi-tenant isolation: las queries sensibles usan `getTenantFilter(session)` y no aceptan `tenantId` del cliente.
- Validacion de inputs: payload maximo 1MB, Zod estricto en posts y sanitizacion basica de HTML.
- Observabilidad: cada request recibe `x-request-id`, propagado en respuestas y logs JSON.
- Error handling: las APIs devuelven `{ "error": "..." }` sin stacktrace ni detalles internos.

## Backups

Con Docker levantado y variables de entorno cargadas:

```bash
npm run backup:db
```

El script usa `pg_dump` dentro del servicio `db` y escribe el archivo en `backups/`, directorio ignorado por Git.
