# Nuxt Website Boilerplate

One codebase that launches any company website in a day. Editors change colours, layouts,
images and seasonal looks (Jamhuri Day, Christmas, New Year) in the CMS, with no code changes
and no redeploys. Built only on free, open-source tools; the only costs are a server and a domain.

**Stack:** Nuxt 4 · Payload CMS 3 · PostgreSQL 17 · Redis · Tailwind CSS 4 · Docker

## Features

- **Theme engine**: 4 presets (Corporate, Creative, Hospitality, Community), colour pickers,
  fonts and button styles, with automatic WCAG contrast checks so editors can't pick unreadable colours.
- **Page builder**: pages are stacks of blocks (hero, slider, features, stats, testimonials,
  team, FAQ, CTA, countdown, forms, newsletter, contact, rich text, case studies, services,
  products, latest posts, client logos, a line between sections), each with variants. Some of
  them: a logo strip that moves slowly (it stops on hover or focus, has a pause button, and stands
  still for "reduce motion"); services one group at a time in tabs; a curved line that draws
  itself when scrolled to; a hero whose brand mark (SVG paths kept in Site settings) traces itself
  and fills in on load; values with a large first letter (for values that spell a word); numbered
  steps; team portraits tinted in the brand colour; a closing call to action with a WhatsApp button and the site's phone
  numbers, email and hours.
- **Products**: `/products` and one page per product at `/products/<slug>` (features, a list of
  modules or business types, how to start, questions and answers), with `SoftwareApplication` data
  for Google. Each product shows a picture of its screen, or, without one, a live preview built
  from CMS text: tabs, figures and rows, labelled "Demo data", sharp at any size and in dark mode.
- **Service pages**: one page per service at `/services/<slug>` (what we do, what's included, how
  it works, related work, questions and answers), with `Service`, breadcrumb and FAQ data for Google.
- **Case studies**: `/work` with filters by industry and service, and one page per project.
- **Blog**: categories with their own pages, authors, reading time, a contents list, code
  highlighted on the server (no script sent to visitors), related posts and an RSS feed (`/rss.xml`).
- **Kenyan tax tools**: a PAYE calculator (`/paye-calculator`) that shows NSSF, SHIF, Housing Levy,
  PAYE band by band and take-home pay as you type, with the working beside it (the salary is not
  put in the address or saved; the form also works without scripts); and a tax deadlines calendar (`/tax-deadlines`)
  with the next twelve months of KRA and payroll due dates, moved off weekends and public holidays,
  plus an "Add to my calendar" file (`/tax-deadlines.ics`). Rates, deadline rules and extra
  holidays are kept in Settings → Tax tools, so a Finance Act change is a CMS edit.
- **Menus and contact**: dropdown menus with columns and one-line descriptions, a collapsible phone
  menu, one or two phone numbers, opening hours as rows of days and times, and a WhatsApp button.
- **Quick search**: a search button, or Ctrl K / ⌘K / "/", finds menu pages, products, services,
  case studies and posts as you type. Its code loads on first use; `/search?q=` works without scripts.
  Editors can turn it off per preset or in site settings.
- **Fast by default**: fonts served from the site itself (no Google Fonts request), images in WebP
  at four widths so phones download the small one, page sections that download and start their
  scripts only when scrolled near, scripts and styles stored compressed (gzip and brotli) at build
  time, a short cross-fade between pages (off for "reduce motion"), and a web app manifest so the
  site can be added to a phone's home screen with its own icon.
- **Accessible and touch friendly**: checked with Lighthouse and at 360 to 1440 px wide in light
  and dark mode; links and buttons get a 44 px tap area on touch screens; the full menu shows from
  1024 px, with the menu button below that; dropdown menus, tabs and quick search work with a
  keyboard.
- **Seasonal campaigns**: scheduled, yearly-repeating looks with their own colours, logo
  accessories, hero and banner, falling snow or confetti, and string lights under the menu. Signed
  preview links let editors check one before it goes live.
- **SEO**: sitemap, robots.txt, canonical links, Open Graph, JSON-LD, redirects (added
  automatically when a page's address changes; old addresses like `/about.php` work too), staging
  kept out of search engines. The CMS address lets search engines fetch uploaded images only, and
  browsers keep those images for a day. Posts, case
  studies, services and products get a share image with their title in the site's colours and fonts
  (`/og/<kind>/<slug>.png`, drawn on the server) unless an editor uploads one.
- **Forms and newsletter**: forms built in the CMS with email notifications, steps (Back and Next
  with a progress bar, each step checked before the next, e.g. the project planner at
  `/start-a-project`), choice cards that allow one or several picks, spam protection
  (rate limit, honeypot, optional Turnstile), newsletter with optional double opt-in, CSV export and
  two-way sync with [Listmonk](https://listmonk.app) for sending campaigns.
- **Privacy**: cookie consent (Google Analytics and Meta Pixel load only after "Accept"),
  privacy page template, optional cookie-free [Umami](https://umami.is) analytics.
- **Production-ready**: small Docker images (~175 MB site, ~230 MB CMS) with memory limits,
  health checks and CI that tests, audits (Lighthouse, link check) and publishes them.

## Quick start

Requires Node 22+.

```bash
npm ci
npm run dev          # http://localhost:3000
```

No secrets or database are needed: content comes from the JSON files in `server/data/`.
To run with the CMS (PostgreSQL, Redis and Mailpit in Docker), see [cms/README.md](cms/README.md).

Optional services for development, started with Docker Compose profiles:

```bash
docker compose -f docker-compose.dev.yml up -d                          # PostgreSQL, Redis, Mailpit
docker compose -f docker-compose.dev.yml --profile newsletter up -d     # + Listmonk  (:9100)
docker compose -f docker-compose.dev.yml --profile analytics up -d      # + Umami     (:3300)
```

## Scripts

| Command               | What it does                                         |
| --------------------- | ---------------------------------------------------- |
| `npm run dev`         | Dev server with hot reload                           |
| `npm run build`       | Production build into `.output/`                     |
| `npm run preview`     | Run the production build locally                     |
| `npm run lint`        | ESLint                                               |
| `npm run typecheck`   | Type-check app and server code                       |
| `npm test`            | Unit tests (Vitest)                                  |
| `npm run lint:tokens` | Find hard-coded colours                              |
| `npm run check:links` | Crawl a running site for broken links and SEO basics |
| `npm run format`      | Format with Prettier                                 |

## Repository layout

```
app/        Nuxt pages, components (blocks, site chrome, forms), composables
server/     API routes, content layer (mock JSON or Payload), SEO routes, health check
shared/     Types and logic used by both the site and the server (theme, SEO, forms)
cms/        Payload CMS: collections, globals, blocks, hooks, migrations
deploy/     Running a site on a server: compose file, settings templates, deploy, secrets and backup scripts
docs/       Decision records (adr/) and deployment guide
```

## Documentation

- **Plan and milestones:** [PLAN.md](PLAN.md)
- **Running the CMS:** [cms/README.md](cms/README.md)
- **Deploying a client site:** [docs/deployment.md](docs/deployment.md)
- **Design decisions:** [docs/adr](docs/adr/README.md)
- **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md)
