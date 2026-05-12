FROM node:22-alpine AS deps
WORKDIR /app

# Copiar solo package.json files para resolver dependencias
COPY package.json package-lock.json* ./
COPY apps/web/package.json apps/web/
COPY packages/auth/package.json packages/auth/
COPY packages/db/package.json packages/db/
COPY packages/logger/package.json packages/logger/
COPY packages/types/package.json packages/types/

# Instalar todas las dependencias (incluidas dev para build)
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Copiar node_modules del stage deps
COPY --from=deps /app/node_modules ./node_modules

# Copiar TODA la estructura del proyecto
COPY . .

# Generar Prisma Client
RUN npm run db:generate

# Build de la aplicación
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Crear usuario no-root para seguridad
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

# Copiar el build standalone de Next.js
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./

# Copiar static assets
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static

# Copiar Prisma schema y client generado
COPY --from=builder --chown=nextjs:nodejs /app/packages/db/prisma ./packages/db/prisma

# Copiar solo node_modules necesarios (instalar en runner para obtener pruned deps)
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder /app/package.json /app/package-lock.json* /app/prisma.config.mjs ./

# Optimizar node_modules para producción (remover deps de dev)
RUN npm prune --production && \
    npm cache clean --force

# Cambiar a usuario no-root
USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

CMD ["sh", "-c", "npx prisma migrate deploy --schema packages/db/prisma/schema.prisma && node apps/web/server.js"]
