# Dockerfile: the Nuxt website. One image for every client; what differs is runtime env + CMS content.
#   docker build --build-arg APP_VERSION=$(git rev-parse --short HEAD) -t website-web .
# Runtime env: see .env.example (NUXT_CONTENT_SOURCE, NUXT_CMS_URL, NUXT_PUBLIC_SITE_URL ...).
# Nuxt bundles everything it needs into .output, so the runtime image has no node_modules.

# ---- build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---- runtime ----
FROM node:22-alpine AS runtime
WORKDIR /app
ARG APP_VERSION=dev
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    APP_VERSION=$APP_VERSION \
    # Keep the heap well inside the container's memory limit (256 MB in deploy/).
    NODE_OPTIONS=--max-old-space-size=192
LABEL org.opencontainers.image.source="https://github.com/nexisoft/lab-nuxt" \
      org.opencontainers.image.description="Website (Nuxt)" \
      org.opencontainers.image.version=$APP_VERSION
# Runs as the image's unprivileged "node" user, never as root.
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health > /dev/null || exit 1
CMD ["node", ".output/server/index.mjs"]
