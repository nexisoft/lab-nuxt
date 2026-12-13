# cms/Dockerfile — Payload CMS (Next.js standalone). Build context: the cms/ folder.
#   docker build --build-arg APP_VERSION=$(git rev-parse --short HEAD) -t website-cms cms/
# Runtime env: DATABASE_URI, PAYLOAD_SECRET, PAYLOAD_PUBLIC_URL, SITE_URL, REVALIDATE_SECRET.
# Uploads are written to /app/media: mount a volume there. Migrations run on startup, before
# /health reports healthy (src/instrumentation.ts).

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS build
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ARG APP_VERSION=dev
# The heap stays well inside the container's memory limit (512 MB in deploy/).
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3200 HOSTNAME=0.0.0.0 \
    APP_VERSION=$APP_VERSION NODE_OPTIONS=--max-old-space-size=384
LABEL org.opencontainers.image.source="https://github.com/nexisoft/lab-nuxt" \
      org.opencontainers.image.description="Website CMS (Payload)" \
      org.opencontainers.image.version=$APP_VERSION
RUN addgroup -S app && adduser -S app -G app && mkdir -p /app/media && chown app:app /app/media
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
# Files for one-time content updates (pictures and text a migration loads; see content-updates/README.md)
COPY --from=build --chown=app:app /app/content-updates ./content-updates
USER app
EXPOSE 3200
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 CMD wget -qO- http://127.0.0.1:3200/health || exit 1
CMD ["node", "server.js"]
