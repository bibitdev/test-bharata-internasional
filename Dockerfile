# Dockerfile
# Multi-stage build for production-ready Next.js + Socket.io image.

# ──────────────── Stage 1: Dependencies ────────────────
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# ──────────────── Stage 2: Builder ────────────────
FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build Next.js
RUN npm run build

# ──────────────── Stage 3: Runner ────────────────
FROM node:20-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy built output
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/tsconfig*.json ./
COPY --from=builder /app/src/lib/socket.ts ./src/lib/socket.ts
COPY --from=builder /app/prisma ./prisma

USER nextjs

EXPOSE 3000

# Run migrations then start the custom server
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]
