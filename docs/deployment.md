# Deployment

How a client site runs in production. M8.1 (images) is done; M8.2–M8.3 automate the steps below
with `deploy/` scripts and GitHub Actions. Until then they can be run by hand.

## 1. The images

CI builds two images after every check passes, on pushes to `demo` / `main` and on release tags:

| Image                           | What               | Size    | RAM in use | Limit  |
| ------------------------------- | ------------------ | ------- | ---------- | ------ |
| `ghcr.io/nexisoft/lab-nuxt-web` | The website (Nuxt) | ~175 MB | ~30–90 MB  | 256 MB |
| `ghcr.io/nexisoft/lab-nuxt-cms` | The CMS (Payload)  | ~230 MB | ~90–150 MB | 512 MB |

Measured on 2 December 2026 (RAM after a few dozen requests). Both run as an unprivileged user, cap
Node's heap below their limit (`NODE_OPTIONS`), and report their health to Docker.

Tags:

- `sha-1a2b3c4`: exactly one commit. Deploy these, so a rollback is "start the previous tag".
- `demo`, `main`: the latest build of that branch (staging follows `demo`).
- `1.2.0`: a release, built from the git tag `v1.2.0` (production).

**One pair of images serves every client.** A site is the images + its settings file + its database
and uploads. No client-specific builds.

## 2. What a site needs on the server

- **Shared** (once per server): PostgreSQL 17 (one database per site), Redis 7 (optional cache),
  Nginx Proxy Manager for domains and HTTPS. None of them exposed to the internet.
- **Per site**: the `web` and `cms` containers, a settings file, and a volume for uploads (`/app/media`
  in the CMS container).
- **Domains**: `client.co.ke` → web:3000, `cms.client.co.ke` → cms:3200 (and `news.` → Listmonk if used).

## 3. Settings per site

CMS (`cms.env`): `DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_PUBLIC_URL=https://cms.client.co.ke`,
`SITE_URL=http://web:3000` (internal, for cache clearing), `SITE_PUBLIC_URL=https://client.co.ke`,
`REVALIDATE_SECRET`, `PREVIEW_SECRET`, `SITE_API_SECRET`, `SMTP_*`, optional `LISTMONK_*`.
Full list with explanations: `cms/.env.example`.

Website (`web.env`): `NUXT_PUBLIC_SITE_URL=https://client.co.ke`, `NUXT_CONTENT_SOURCE=payload`,
`NUXT_CMS_URL=http://cms:3200` (internal), `NUXT_CMS_PUBLIC_URL=https://cms.client.co.ke`,
`NUXT_REDIS_URL`, and the same secrets as the CMS (`NUXT_REVALIDATE_SECRET`, `NUXT_PREVIEW_SECRET`,
`NUXT_CMS_API_SECRET`). Staging also sets `NUXT_PUBLIC_INDEXABLE=false`. Full list: `.env.example`.

Generate each secret with `openssl rand -hex 32`. Settings files live only on the server (mode 600),
never in git.

## 4. Running a site by hand (until M8.3)

```yaml
# /srv/sites/<client>/compose.yml
services:
  cms:
    image: ghcr.io/nexisoft/lab-nuxt-cms:sha-1a2b3c4
    env_file: cms.env
    volumes: [media:/app/media]
    mem_limit: 512m
    restart: unless-stopped
    networks: [shared]
  web:
    image: ghcr.io/nexisoft/lab-nuxt-web:sha-1a2b3c4
    env_file: web.env
    mem_limit: 256m
    restart: unless-stopped
    depends_on: [cms]
    networks: [shared]
volumes:
  media:
networks:
  shared:
    external: true # the network Nginx Proxy Manager, Postgres and Redis are on
```

```bash
docker compose pull && docker compose up -d   # the CMS applies database migrations on startup
docker compose ps                              # both should become "healthy" within a minute
curl -s https://client.co.ke/api/health        # {"status":"ok","version":"sha-1a2b3c4",...}
curl -s https://cms.client.co.ke/health
```

First time only: create the database, then `npm run seed` is **not** used in production. Create the
first admin user at `https://cms.client.co.ke/admin` (Payload asks for one on first visit).

**Roll back**: put the previous tag back in `compose.yml` and run `docker compose up -d` again.
Database migrations only add things, so the previous version keeps working.

## 5. Health checks (for the server's uptime monitor)

| URL                     | Meaning                                                     |
| ----------------------- | ----------------------------------------------------------- |
| `/api/health` (website) | The web container is up. Cheap, safe to check every minute. |
| `/api/health?deep=1`    | Also checks it can read the CMS. 503 if not.                |
| `/health` (CMS)         | The CMS container is up.                                    |

Each answers with the running `version`, so a monitor (or you) can see which release is live.
