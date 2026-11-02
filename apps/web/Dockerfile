# syntax=docker/dockerfile:1.7
# ─────────────────────────────────────────────────────────────────────────────
# Prisma Patín — Multi-stage Dockerfile
# Optimizado para Next.js 15 standalone + Turborepo monorepo
# Non-root user, capa de cache de dependencias separada.
# ─────────────────────────────────────────────────────────────────────────────

FROM node:20-alpine AS base
WORKDIR /app
# pnpm via corepack (sin descargas extra)
RUN corepack enable && corepack prepare pnpm@latest --activate

# ── deps: solo instala dependencias (cacheada si lockfile no cambia) ──────────
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json                ./apps/web/package.json
COPY packages/db/package.json             ./packages/db/package.json
COPY packages/auth/package.json           ./packages/auth/package.json
COPY packages/logger/package.json         ./packages/logger/package.json

RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prefer-offline

# ── builder: genera cliente Prisma y compila Next.js ─────────────────────────
FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules               ./node_modules
COPY --from=deps /app/apps/web/node_modules      ./apps/web/node_modules
COPY --from=deps /app/packages/db/node_modules   ./packages/db/node_modules

COPY . .

# Genera el cliente Prisma dentro del builder (no en runtime)
RUN pnpm --filter @repo/db run generate

# Build de producción con output standalone
RUN pnpm --filter @repo/web run build

# ── runner: imagen mínima de producción (non-root) ───────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Crear usuario y grupo sin privilegios
RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

# Copiar solo lo necesario del build standalone
COPY --from=builder /app/apps/web/public                         ./public
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/.next/standalone                               ./
COPY --from=builder --chown=nextjs:nodejs \
     /app/apps/web/.next/static                                   ./.next/static

USER nextjs

EXPOSE 3000

# Healthcheck mínimo
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]

