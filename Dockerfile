# ---------- DEPS ----------
FROM node:22-alpine AS deps
WORKDIR /app
 
COPY package.json package-lock.json* ./
COPY apps/web/package.json apps/web/
COPY packages/auth/package.json packages/auth/
COPY packages/db/package.json packages/db/
COPY packages/logger/package.json packages/logger/
COPY packages/types/package.json packages/types/
COPY packages/exercise/package.json packages/exercise/

# Prisma necesita el esquema durante el postinstall de npm ci
COPY packages/db/prisma/ packages/db/prisma/
COPY prisma.config.mjs ./

RUN npm ci
 
# ---------- BUILDER ----------
FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
 
COPY --from=deps /app/node_modules ./node_modules

COPY apps/web/tailwind.config.mjs apps/web/
COPY apps/web/postcss.config.mjs apps/web/

COPY . .
 
RUN npm run db:generate
RUN npm run build
 
# ---------- RUNNER ----------
FROM node:22-alpine AS runner
WORKDIR /app
 
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# 👇 CAMBIO: Definición explícita de HOSTNAME para evitar bugs de bind en runtime
ENV HOSTNAME="0.0.0.0"
# 👆 FIN CAMBIO
 
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001
 
# Standalone (estructura monorepo)
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
 
# Static (CRÍTICO para UI)
#COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static

# 👇 CAMBIO: Copia de la carpeta public requerida para recursos estáticos globales
#COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./public
# 👆 FIN CAMBIO
 
# Prisma
COPY --from=builder --chown=nextjs:nodejs /app/packages/db/prisma ./packages/db/prisma
 
# 👇 CAMBIO: Copia estricta de las dependencias raíz y de prisma.config para que Prisma 7 resuelva la base de datos
COPY --from=builder /app/package.json /app/package-lock.json* ./
COPY --from=builder /app/prisma.config.* ./
# 👆 FIN CAMBIO

USER nextjs
 
EXPOSE 3000
 
# Healthcheck robusto (Node, no wget)
HEALTHCHECK --interval=20s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3000', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"
 
# Startup limpio + Prisma
CMD ["node", "apps/web/server.js"]