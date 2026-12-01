# Nuxt Website Boilerplate

One Nuxt 4 codebase that will launch any company website in a day: CMS-driven colours,
layouts and seasonal campaigns, full SEO, automated deployment. Free and open-source tools only.

- **Plan and phases:** [PLAN.md](PLAN.md)
- **Decisions:** [docs/adr](docs/adr/README.md)
- **How to contribute:** [CONTRIBUTING.md](CONTRIBUTING.md)

## Quick start

Requires Node 22+.

```bash
npm ci
npm run dev          # http://localhost:3000
```

No secrets are needed to run the site. Copy `.env.example` to `.env` only to override values.

By default content comes from the JSON files in `server/data/`. To run with the CMS
(Payload, in `cms/`), see [cms/README.md](cms/README.md).

## Scripts

| Command               | What it does                               |
| --------------------- | ------------------------------------------ |
| `npm run dev`         | Dev server with hot reload                 |
| `npm run build`       | Production build into `.output/`           |
| `npm run preview`     | Run the production build locally           |
| `npm run lint`        | ESLint (Nuxt rules)                        |
| `npm run typecheck`   | Type-check app and server code             |
| `npm test`            | Unit tests (Vitest)                        |
| `npm run lint:tokens` | Find hard-coded colours (enforced from M2) |
| `npm run format`      | Format with Prettier                       |

## Docker

```bash
docker network create app-net   # once per server
docker compose up -d --build
```
