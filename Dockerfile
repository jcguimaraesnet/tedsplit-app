# syntax=docker/dockerfile:1
# Production image: Next.js standalone server plus the migrator, which the
# `migrate` service in compose.yaml runs once before the app starts.

FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Placeholder only for `next build`, which loads the auth module. The real
# secret comes from /opt/tedsplit/.env at runtime and is never in the image.
RUN BETTER_AUTH_SECRET=build-time-placeholder-not-used-at-runtime pnpm build

# The migrator runs outside the standalone server, so it gets its own small
# install of drizzle-orm and postgres, in the versions of package.json.
FROM base AS migrator
WORKDIR /migrator
COPY package.json ./app-package.json
RUN npm init -y >/dev/null \
  && npm install --omit=dev --no-audit --no-fund \
    "drizzle-orm@$(node -p "require('./app-package.json').dependencies['drizzle-orm']")" \
    "postgres@$(node -p "require('./app-package.json').dependencies.postgres")"

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public
COPY --from=migrator /migrator/node_modules ./migrate/node_modules
COPY scripts/migrate.mjs ./migrate/migrate.mjs
COPY drizzle ./drizzle
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
