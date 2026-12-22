# syntax=docker/dockerfile:1.7
# ─────────────────────────────────────────────────────────────────────────────
# Prisma Patín — Multi-stage Dockerfile
# Optimizado para Next.js 15 standalone + monorepo npm workspaces.
# Non-root user (nextjs:nodejs), npm ci (sin pnpm), HEALTHCHECK activo.
# Node 22 LTS fijado en .nvmrc y en el tag base de esta imagen.
# ─────────────────────────────────────────────────────────────────────────────

FROM node:22-alpine AS base
WORKDIR /app

# ── deps: instala dependencias con npm ci (reproducible, sin pnpm) ───────────
FROM base AS deps

# Copiamos solo los manifiestos para aprovechar la capa de caché de Docker
COPY package.json package-lock.json ./
COPY apps/web/package.json          ./apps/web/package.json
COPY packages/db/package.json       ./packages/db/package.json
COPY packages/auth/package.json     ./packages/auth/package.json
COPY packages/logger/package.json   ./packages/logger/package.json
COPY packages/types/package.json    ./packages/types/package.json
COPY packages/exercise/package.json ./packages/exercise/package.json

# npm ci respeta package-lock.json exactamente; falla si hay drift
RUN apk add --no-cache libc6-compat
RUN npm ci --ignore-scripts
# ── builder: genera cliente Prisma y compila Next.js ─────────────────────────
FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Genera el cliente Prisma dentro del builder (no en runtime)
RUN npm run db:generate

# Build de producción con output standalone
RUN npm run build

# ── migrator: imagen dedicada con Prisma 7 CLI + migraciones ─────────────────
FROM base AS migrator
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json prisma.config.mjs ./
COPY packages/db ./packages/db
RUN addgroup --system --gid 1001 nodejs \
     && adduser --system --uid 1001 nextjs \
     && chown -R nextjs:nodejs /app
USER nextjs
CMD ["npx", "prisma", "migrate", "deploy", "--schema=packages/db/prisma/schema.prisma"]

# ── runner: imagen mínima de producción (non-root) ───────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Usuario sin privilegios
RUN addgroup --system --gid 1001 nodejs \
     && adduser --system --uid 1001 nextjs

# Standalone (monorepo: preserva apps/web/server.js)
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/.next/standalone ./

# Static de Next.js → debe ir dentro de apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/.next/static ./apps/web/.next/static

# Public de Next.js → debe ir dentro de apps/web/public
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/public ./apps/web/public

# Crear directorio de uploads con permisos correctos
RUN mkdir -p /app/apps/web/public/uploads/avatars \
     && chown -R nextjs:nodejs /app/apps/web/public

ENV UPLOADS_DIR=/app/apps/web/public/uploads

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
     CMD wget -qO- http://127.0.0.1:3000/api/health > /dev/null 2>&1 || exit 1

# CMD con path del monorepo
CMD ["node", "apps/web/server.js"]

