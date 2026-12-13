# Deployment

How a client site runs in production. M8.1 (images) is done. The files for one site are in
`deploy/site/`. The first install is by hand (section 4); after that every push can deploy itself (section 6).

## 1. The images

CI builds two images after every check passes, on pushes to `demo`, `main` and `nexify` and on release tags:

| Image                           | What               | Size    | RAM in use | Limit  |
| ------------------------------- | ------------------ | ------- | ---------- | ------ |
| `ghcr.io/nexisoft/lab-nuxt-web` | The website (Nuxt) | ~175 MB | ~30–90 MB  | 256 MB |
| `ghcr.io/nexisoft/lab-nuxt-cms` | The CMS (Payload)  | ~230 MB | ~90–150 MB | 512 MB |

Measured on 2 December 2026 (RAM after a few dozen requests). Both run as an unprivileged user, cap
Node's heap below their limit (`NODE_OPTIONS`), and report their health to Docker.

Tags:

- `sha-1a2b3c4`: exactly one commit. Deploy these, so a rollback is "start the previous tag".
- `demo`, `main`, `nexify`: the latest build of that branch (staging follows `demo`).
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

## 4. Installing a site (once, by hand)

The files are in [`deploy/site/`](../deploy/site/). They expect PostgreSQL and Nginx Proxy Manager
to be running already, on one Docker network. Nothing is published on the host's ports.

**Pull access.** The images are private. Log in once on the server with a GitHub token that can only
read packages (GitHub → Settings → Developer settings → Personal access tokens (classic), scope
`read:packages`):

```bash
docker login ghcr.io -u <github-user>      # paste the token as the password
```

**1. Database.** Make a user and a database for the site (a password of letters and digits:
`openssl rand -hex 24`):

```bash
docker exec -it <postgres-container> psql -U postgres \
  -c "CREATE USER client WITH PASSWORD '<password>';" \
  -c "CREATE DATABASE client OWNER client;"
```

**2. Settings.** Copy `deploy/site/` to `/srv/sites/<client>/`, then:

```bash
cp .env.example .env && cp cms.env.example cms.env && cp web.env.example web.env
docker network inspect <network> --format '{{range .Containers}}{{.IPv4Address}} {{.Name}}{{println}}{{end}}'
nano .env cms.env web.env      # network, two free addresses, domains, database, email
sh make-secrets.sh             # fills the secrets, copies the shared ones, chmod 600
```

**3. Content (optional).** Without this step the CMS starts empty: it creates its tables on first
start and asks for the first admin user at `https://cms.<domain>/admin`. To start with the content
of a branch (`server/data/`, `public/`), make it on a development machine: seed an empty database
(`npx payload migrate`, then `npm run seed`, both with `NODE_ENV=production`), delete the seed's
admin user, `pg_dump --no-owner --no-privileges` it and pack `cms/media/`. On the server, load both
**before the first start**:

```bash
gunzip -c content.sql.gz | docker exec -i -e PGPASSWORD='<password>' <postgres-container> \
  psql -q -h 127.0.0.1 -U client -d client
docker compose run --rm --no-deps -v "$PWD/media.tar.gz:/tmp/media.tar.gz:ro" \
  --entrypoint tar cms -xzf /tmp/media.tar.gz -C /app/media
```

**4. Start.**

```bash
docker compose pull && docker compose up -d
docker compose ps                    # both "healthy" within a minute
docker compose logs --tail 30 cms    # errors would show here
```

**5. Domains** in Nginx Proxy Manager. It must be on the same network (if not:
`docker network connect <network> <npm-container>`).

| Domain             | Forward to                     |
| ------------------ | ------------------------------ |
| `client.co.ke`     | `http://<WEB_IP>:3000`         |
| `cms.client.co.ke` | `http://<CMS_IP>:3200`         |
| `www.client.co.ke` | Redirection host to the domain |

Turn on SSL (Let's Encrypt), Force SSL and HTTP/2. Pages must reach visitors compressed:
`curl -sI -H 'Accept-Encoding: gzip' https://client.co.ke | grep -i content-encoding` should say
`gzip`. If it doesn't, add `gzip on;` in the proxy host's Advanced tab.

```bash
curl -s https://client.co.ke/api/health   # {"status":"ok","version":"sha-1a2b3c4",...}
curl -s https://cms.client.co.ke/health
```

**Update**: `./deploy.sh sha-1a2b3c4`. It backs up, downloads the release, starts it and waits until
both containers are healthy and the site can read the CMS. If not, it starts the previous release
again, ends with an error and keeps the failed release's log in `deploy-failed.log`. The CMS applies
new database migrations as soon as it starts, and reports healthy only when they have finished, so the
deploy waits for them (up to about two minutes) and rolls back if one fails. Visitors can see a few
seconds of downtime while the containers are replaced.

**Content changes in a release**: a change to a live site's content (new products, a menu, pictures)
can ship as a one-time content update instead of being typed into the CMS: see
`cms/content-updates/README.md`.

**Roll back**: the same command with the older tag. Migrations only add things, so the previous
version keeps working.

**Backups**: `backup.sh` dumps the database and packs the uploads into `backups/`, keeping 14 days.
Run it daily from cron (the line is at the top of the script) and copy `backups/` off the server now
and then. To restore, load the files as in step 3.

## 5. Health checks (for the server's uptime monitor)

| URL                     | Meaning                                                     |
| ----------------------- | ----------------------------------------------------------- |
| `/api/health` (website) | The web container is up. Cheap, safe to check every minute. |
| `/api/health?deep=1`    | Also checks it can read the CMS. 503 if not.                |
| `/health` (CMS)         | The CMS is up and its migrations have run. 503 until then.  |

Each answers with the running `version`, so a monitor (or you) can see which release is live.

## 6. Deploy on every push

`git push` → GitHub runs all checks → builds the two images → logs in to the server → `deploy.sh`.
The `deploy` job in `.github/workflows/ci.yml` does this for the `nexify` branch. It is off until the
repository variable `DEPLOY_HOST` exists. A push changes the **code** on the server, never the
**content**: that lives in the site's database and is edited in the CMS.

**On the server**, as the user who owns the site's folder and may use Docker, make a key that can run
`deploy.sh` and nothing else:

```bash
ssh-keygen -t ed25519 -N '' -C github-deploy -f ~/github-deploy
printf '\n%s\n' "restrict,command=\"/srv/sites/<client>/deploy.sh\" $(cat ~/github-deploy.pub)" >> ~/.ssh/authorized_keys

# try the key the way GitHub will use it, with the release that is live now: must end with "LIVE: …"
ssh -i ~/github-deploy -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new \
  "$USER@127.0.0.1" "$(grep '^IMAGE_TAG=' /srv/sites/<client>/.env | cut -d= -f2)" < /dev/null

cat ~/github-deploy                            # the private key: copy it to GitHub (below)
rm ~/github-deploy ~/github-deploy.pub         # then remove both files
```

**On GitHub**, in the repository's Settings:

| Where                                      | Name                 | Value                                                   |
| ------------------------------------------ | -------------------- | ------------------------------------------------------- |
| Environments → `production` → secret       | `DEPLOY_SSH_KEY`     | The private key                                         |
| Environments → `production`                | Deployment branches  | Only `nexify`, so no other branch can use the key       |
| Secrets and variables → Actions → variable | `DEPLOY_USER`        | The user on the server                                  |
| Same                                       | `DEPLOY_KNOWN_HOSTS` | The output of `ssh-keyscan -t ed25519 <server address>` |
| Same                                       | `DEPLOY_PORT`        | Only if SSH isn't on port 22                            |
| Same, last                                 | `DEPLOY_HOST`        | The server's address. This switches deploys on          |

Delete `DEPLOY_HOST` to switch them off. `deploy.sh` and `compose.yml` on the server don't update
themselves: after a change to `deploy/site/`, copy them over again.
