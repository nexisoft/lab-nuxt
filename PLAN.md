# Website Boilerplate: Phase Plan

The full plan, with architecture, reasons and diagrams, is in the shared doc
**Nuxt Website Boilerplate: Architecture & Roadmap** (Phase plan tab). This file is the
short version that lives next to the code. If the two disagree, the doc wins: update this file.

## Goal

One Nuxt 4 codebase plus Payload CMS (PostgreSQL) that can launch any company website in
a day. Editors change colours, layouts, images, animations and seasonal looks
(Jamhuri Day, Christmas) in the admin, with no code changes and no redeploys.
Free and open-source tools only; the only costs are the server and the domain.

## Branches

- `main`: the intern's milestone work.
- `demo`: the fast build. `main` is merged into `demo` at the start of every milestone.
- Each milestone on `demo` ends with a pull request into `main`. The intern reviews it,
  runs it and answers the review questions in `next.txt` before it is merged.

## Decisions to confirm before Phase 0

| #   | Decision              | Recommendation                                                          |
| --- | --------------------- | ----------------------------------------------------------------------- |
| 1   | Repo layout           | Nuxt at the repo root, Payload in `cms/`                                |
| 2   | Supabase contact form | Site must start without Supabase keys; replace with Payload forms in M7 |
| 3   | Reverse proxy         | Reuse the Nginx Proxy Manager already on the server                     |
| 4   | Staging address       | `demo.<company-domain>` behind basic auth                               |
| 5   | First real client     | Pick one to aim Gate C at                                               |
| 6   | Package manager       | npm                                                                     |

## Phases

Sizes: S = a day or two, M = about a week, L = two weeks or more.

### Phase 0: Groundwork (S)

- [x] Merge `main` into `demo` (already up to date)
- [x] Site boots without Supabase keys (contact endpoint returns 503 instead of crashing)
- [x] ESLint + Prettier, Vitest, `npm run typecheck`, token lint (report-only until M2)
- [x] GitHub Actions on every PR: install, lint, typecheck, test, build
- [x] `docs/adr/` with the first decision records
- [x] CONTRIBUTING guide (branches, commit style, PR checklist)
- [x] First green CI run on GitHub (demo, 6f65a34)

Done when: a fresh clone runs `npm ci && npm run dev` with no secrets, and PRs show green checks.

### Phase 1: Foundation on mock data (M)

Data lives in `server/data/*.json`, served by the same API shapes Payload will use later.

- **M1 Foundation and layout** (intern, in review)
- [x] **M2 Theme engine**: tokens → CSS variables in `<head>`, Tailwind `@theme inline`,
      4 presets (Corporate, Creative, Hospitality, Community), approved fonts, button styles,
      WCAG contrast tests. Done when changing `preset` in `site.json` restyles every page.
- [x] **M3 Page builder**: `[...slug].vue` + block registry, 9 blocks with variants,
      `v-reveal`, header/footer variants, pages moved to JSON, dev-only `/_blocks` gallery.
      Done when a new page is one JSON file and Home scores Lighthouse 95+ on mobile.
- [ ] **Gate A**: the same content shown in four presets, switched by one value.
      Ready to demo: `npm run dev`, then open `/_blocks` or `/?preset=creative`.
      Still to check: Lighthouse 95+ on mobile (run it in Chrome DevTools).

Try it: `/?preset=creative`, `/?preset=hospitality`, `/?campaign=jamhuri-day`,
`/?at=2026-12-24T10:00:00%2B03:00` (Christmas). Previews work in dev; in production they need
`?token=<NUXT_PREVIEW_TOKEN>`.

### Phase 2: CMS-driven (L)

- [x] **M3.1 Navbar variants, hero banner and slider** (built first, because M4's Payload
      block configs mirror these layouts):
  - Navbar variants: simple, centered, split (logo in the middle), minimal (menu button only),
    transparent over the hero (solid on scroll), optional top bar (phone, email, socials)
  - Navbar options: sticky, shrink on scroll, dropdown sub-menus, mobile menu style
    (dropdown, side drawer, full screen)
  - Hero **banner** (full-width image + text, text position, overlay strength) and hero
    **slider** (2–5 slides, autoplay, arrows, dots, swipe, pause button, no autoplay with
    reduced motion, only slide 1 loads immediately, fixed ratio)
  - Per-slide show-from / show-until dates; image banner block for offers
  - Done when every navbar variant works on mobile and desktop in all presets and Home with a
    slider still scores Lighthouse 95+ on mobile
- [x] **M4 Payload CMS**: `cms/` app, collections (Users, Media, Pages, Posts, Presets,
      Campaigns), Site settings global, content source layer (`CONTENT_SOURCE=mock|payload`),
      Redis cache + `POST /api/_revalidate`, migrations, seed script.
- [x] **M5 Seasonal campaigns**: scheduling in Africa/Nairobi time, priority, yearly repeat,
      contrast validation, signed preview links, cache capped at the next campaign boundary,
      decorations (flag ribbon, snow, confetti). Campaign extras: seasonal logo + favicon upload,
      logo accessory (Santa hat, snow cap, flag pin, party hat, crescent; corner, size, tilt,
      offset), campaign slides added to the hero slider, countdown block.
  - Built as: one campaign "home page hero" (text, image, button) instead of a list of slides:
    simpler for editors. On a slider it becomes the first slide; on other heroes it replaces the copy.
  - Contrast: the CMS refuses unreadable colours (WCAG AA 4.5:1) on presets, site overrides and
    campaigns, and points at the colour that changed. Same maths as the site, checked by a test.
  - Preview: "Preview" button on campaigns and presets opens a signed link (HMAC, 24 h,
    tamper-proof). `PREVIEW_SECRET` in the CMS = `NUXT_PREVIEW_SECRET` on the site.
- [x] **M6 SEO automation**: sitemap, robots, redirects, share images, structured data,
      canonical URLs, link checker and Lighthouse CI.
  - Built as: our own small, tested code instead of `@nuxtjs/seo`, no runtime share-image
    rendering (RAM), Payload's official SEO plugin for the editor side. See ADR 0007.
  - Redirects: a CMS collection plus an automatic 301 when a published page or post changes slug.
  - Staging: `NUXT_PUBLIC_INDEXABLE=false` blocks indexing (robots.txt, meta tag, header).
- **Gate B**: a non-developer changes colours, builds a page and schedules a campaign with no help.

### Phase 3: Production (L)

- [x] **M7 Forms, newsletter, consent** (agreed 2026-12-02):
  - Email over any SMTP provider (chosen per client at go-live); Mailpit catches emails in dev.
  - Payload form builder: editors build any form; a Form section and the Contact section render it.
    Submissions saved in Payload, emails per form. Spam: honeypot + rate limit, Turnstile if keys set.
  - Supabase removed (the contact endpoint was its only use).
  - Newsletter, Listmonk optional: signups stored in Payload with double opt-in, unsubscribe link
    and CSV export. Listmonk only for clients who send newsletters; confirmed subscribers sync to it.
  - Umami analytics (no cookies). Consent banner only when tracking scripts (Google Analytics,
    Meta Pixel) are configured; those load only after "Accept".
  - Privacy page template aligned with the Kenya Data Protection Act 2019, filled from Site settings.
- **M8 CI/CD and operations** (plan agreed 2026-12-02):
  - [x] M8.1 Images: hardened site Dockerfile (non-root, health check, `/api/health`); CI publishes the
    web and CMS images to GHCR, tagged by commit and release version. One image for every client.
  - M8.2 Server layout (`deploy/`): shared Postgres + Redis (memory-limited, never exposed), a per-site
    template (web 256 MB, CMS 512 MB, Listmonk 64 MB if used), settings template, add-a-site script.
    Secrets only on the server. Domains: site, `cms.` and `news.` via Nginx Proxy Manager.
    Staging at `demo.<domain>` from the `demo` branch, password-protected and not indexable.
  - M8.3 (built and tested with broken releases on 11 December 2026; waits for the first server
    install) `deploy.sh <version>`: back up, pull, start, wait for health checks, automatic rollback.
    GitHub Actions over SSH (deploy-only key): staging on every push to `demo`, production on a
    `v*` tag. One deploy at a time. Proven with a deliberately broken deploy.
  - M8.4 Operations: log size limits, firewall (22/80/443 only), automatic security updates,
    `OPERATIONS.md` runbook (deploy, roll back, add a client, change a secret).
  - Not now (decided): backups (risk accepted until real clients; add before go-live), Uptime Kuma
    (the server's existing email monitoring watches the health endpoints), Umami.
  - Gate: staging live and updating on push, broken deploy rolls back, containers within limits.
- **M9 New-client kit**: `create-site`, `cms:bootstrap`, go-live checklist, editor guide.
- **Gate C**: two different sites from one image on the 8 GB server, both deployed by CI.

### Phase 4: Optional modules (after the first client)

Events, careers, downloads, Swahili, M-Pesa, Property and Education presets,
Meilisearch, gallery/pricing/video blocks. Built only when a client needs them.
Promo popup: left out until a client asks (popups annoy visitors and can hurt mobile SEO).

## Definition of done (every milestone)

- [ ] Build passes with 0 errors; lint, typecheck, token check and tests are green
- [ ] Works in light and dark mode, mobile and desktop, at least two presets
- [ ] View Page Source shows full HTML, `<title>` and meta tags
- [ ] No secrets in the repo; the site starts without optional services
- [ ] Memory stays within container limits (`docker stats`)
- [ ] Plan doc and this file updated if a decision changed
