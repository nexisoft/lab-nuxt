# Website CMS (Payload)

Payload 3 on PostgreSQL. Editors manage pages, blog posts, images, campaigns, presets and
site settings here; the Nuxt site reads them through its content layer (see ../docs/adr/0006).

## First run

```bash
# from the repo root: PostgreSQL on :5434 and Redis on :6381
docker compose -f docker-compose.dev.yml up -d

cd cms
cp .env.example .env        # then set PAYLOAD_SECRET, REVALIDATE_SECRET, PREVIEW_SECRET, SITE_API_SECRET, SEED_ADMIN_PASSWORD
npm ci
npm run seed                # creates the admin user and loads the demo content
npm run dev                 # admin: http://localhost:3200/admin
```

Then run the site against the CMS (repo root):

```bash
NUXT_CONTENT_SOURCE=payload NUXT_CMS_URL=http://localhost:3200 \
NUXT_CMS_PUBLIC_URL=http://localhost:3200 NUXT_REDIS_URL=redis://127.0.0.1:6381 \
NUXT_REVALIDATE_SECRET=<same as cms/.env> NUXT_CMS_API_SECRET=<SITE_API_SECRET in cms/.env> \
npm run dev -- --port 3100
```

Set `SITE_URL` in `cms/.env` to the site's address (http://localhost:3100 above) so saves clear
the site cache. Restart `npm run dev` after changing `.env` or the Payload config.

## Email, forms and newsletter

- **Email in development:** Mailpit (started by `docker-compose.dev.yml`) catches every email.
  Read them at http://localhost:8025. In production set the `SMTP_*` variables for the client's
  provider (Brevo, Zoho, the domain's mailbox ...). Without `SMTP_HOST`, emails go to the console.
- **Forms:** Content → Forms. Each form chooses its fields, button text, confirmation message and
  who gets an email (`{{name}}`, `{{email}}` and `{{*:table}}` fill in what the visitor wrote).
  Put it on a page with a "Form" or "Contact details + form" section. Submissions: Content → Form Submissions.
- **Newsletter:** signups land in Content → Subscribers after the person confirms by email.
  "Download confirmed subscribers (CSV)" exports them.
- **Listmonk (optional, for sending newsletters):**
  1. `docker compose -f docker-compose.dev.yml --profile newsletter up -d` → http://localhost:9100
     (dev login `admin` / `listmonk-dev-only`).
  2. In Listmonk: Admin → Users → New, type **API**, and copy the token. Note a list's ID under Lists.
     Use a single opt-in list: people already confirmed with us.
  3. Set `LISTMONK_URL`, `LISTMONK_PUBLIC_URL`, `LISTMONK_API_USER`, `LISTMONK_API_TOKEN` and
     `LISTMONK_LIST_ID` in `cms/.env` and restart.
  4. In Listmonk, Settings → SMTP: the client's mail provider, then **Save**. Only enabled servers send,
     and Listmonk rotates between all enabled ones.

  The two lists then behave as one: confirms and unsubscribes in the CMS reach Listmonk at once, and
  every 5 minutes the CMS picks up unsubscribes, blocklisting and new people from Listmonk
  (`lib/newsletterSync.ts`; "unsubscribed" wins when they disagree). "Sync with Listmonk now" on the
  Subscribers screen runs it on demand, e.g. right after connecting Listmonk to an existing list.

- **Confirmation email:** on by default. Site settings → Marketing → "Ask new subscribers to confirm by
  email" switches it off; people are then added at once and get a welcome email with an unsubscribe link.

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

| Role   | Can do                                  |
| ------ | --------------------------------------- |
| admin  | Everything, including users and presets |
| editor | Pages, media, campaigns, site settings  |
| author | Blog posts and media                    |

## Docker

```bash
docker build -t website-cms cms/
```

Needs `DATABASE_URI`, `PAYLOAD_SECRET`, `PAYLOAD_PUBLIC_URL`, `SITE_URL`, `REVALIDATE_SECRET`.
Mount a volume at `/app/media` for uploads. Migrations run automatically on startup.
