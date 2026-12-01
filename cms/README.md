# Website CMS (Payload)

Payload 3 on PostgreSQL. Editors manage pages, blog posts, images, campaigns, presets and
site settings here; the Nuxt site reads them through its content layer (see ../docs/adr/0006).

## First run

```bash
# from the repo root: PostgreSQL on :5434 and Redis on :6381
docker compose -f docker-compose.dev.yml up -d

cd cms
cp .env.example .env        # then set PAYLOAD_SECRET, REVALIDATE_SECRET, SEED_ADMIN_PASSWORD
npm ci
npm run seed                # creates the admin user and loads the demo content
npm run dev                 # admin: http://localhost:3200/admin
```

Then run the site against the CMS (repo root):

```bash
NUXT_CONTENT_SOURCE=payload NUXT_CMS_URL=http://localhost:3200 \
NUXT_CMS_PUBLIC_URL=http://localhost:3200 NUXT_REDIS_URL=redis://127.0.0.1:6381 \
NUXT_REVALIDATE_SECRET=<same as cms/.env> npm run dev -- --port 3100
```

Set `SITE_URL` in `cms/.env` to the site's address (http://localhost:3100 above) so saves clear
the site cache.

## Changing the content structure

1. Edit a collection, global or block in `src/`.
2. `npm run generate:types` (CI fails if `src/payload-types.ts` is out of date).
3. `npm run migrate:create <name>` and commit the new file in `src/migrations/`.
   In development the database follows the config automatically; production only changes
   through migrations, which run on startup.
4. If the API output changed, refresh the site's test fixtures and update
   `server/utils/content/payload.ts`:
   ```bash
   curl -s 'http://localhost:3200/api/pages?where%5Bslug%5D%5Bequals%5D=home&depth=2&limit=1' > ../tests/fixtures/payload-page-home.json
   ```

## Roles

| Role   | Can do                                              |
| ------ | --------------------------------------------------- |
| admin  | Everything, including users and presets             |
| editor | Pages, media, campaigns, site settings              |
| author | Blog posts and media                                |

## Docker

```bash
docker build -t website-cms cms/
```

Needs `DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_PUBLIC_URL`, `SITE_URL`, `REVALIDATE_SECRET`.
Mount a volume at `/app/media` for uploads. Migrations run automatically on startup.
