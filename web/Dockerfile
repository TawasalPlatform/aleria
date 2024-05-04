FROM node:20-alpine AS deps
WORKDIR /app

COPY jobs/package.json ./jobs/
COPY web/package.json ./web/
COPY drizzle/ ./drizzle/
COPY package.json package-lock.json ./
RUN npm install

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/web/node_modules ./web/node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN cd web && npm run build

RUN ls -la ./web/.next

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/web/.next/standalone ./web
COPY --from=builder --chown=nextjs:nodejs /app/web/.next/static ./web/.next/static
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/web/node_modules ./web/node_modules
COPY --from=builder /app/web/package.json ./web/package.json
COPY --from=builder /app/web/next.config.js ./web/next.config.js

RUN mkdir -p /app/web/public
RUN chown -R nextjs:nodejs /app/web/public/ # cyka blyat

USER nextjs
EXPOSE 3000
ENV PORT 3000
WORKDIR /app/web

CMD HOSTNAME="0.0.0.0" node server.js
