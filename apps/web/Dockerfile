# syntax=docker/dockerfile:1.7
# ─────────────────────────────────────────────────────────────────────────────
# Prisma Patín — Multi-stage Dockerfile
# Optimizado para Next.js 15 standalone + monorepo npm workspaces.
# Non-root user (nextjs:nodejs), npm ci (sin pnpm), HEALTHCHECK activo.
# Node 20 LTS fijado en .nvmrc y en el tag base de esta imagen.
# ─────────────────────────────────────────────────────────────────────────────

FROM node:20-alpine AS base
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

# npm ci respeta package-lock.json exactamente; falla si hay drift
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

# ── runner: imagen mínima de producción (non-root) ───────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Usuario sin privilegios — coincide con el esperado por Next.js standalone
RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

# Solo los artefactos del build standalone (imagen mínima)
COPY --from=builder /app/apps/web/public ./public
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/.next/static ./.next/static

USER nextjs

EXPOSE 3000

# Healthcheck: falla si /api/health no responde en 5 s
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]

