# 0007. SEO built in-house, editor side from Payload's SEO plugin

Date: 2026-12-01 · Status: Accepted

## Context

M6 needs a sitemap, robots.txt, redirects, share images, structured data (JSON-LD), canonical
URLs, and checks in CI. The usual choice is `@nuxtjs/seo` (sitemap, robots, schema-org,
og-image, link-checker). When we checked (Nuxt 4.6.4, @unhead/vue 3.4.3):

- `nuxt-schema-org` needs @unhead/vue ^3.5, newer than Nuxt ships: a peer conflict.
- `nuxt-og-image` renders images at runtime with satori + resvg + sharp + fonts. That is the
  heaviest part of the web container and the one most likely to spike memory (ADR 0003, the
  "no elephant" rule), for an image most visitors never see.
- The sitemap and robots modules pull zod/valibot peers and a site-config layer for what is
  about 40 lines with our content layer.

## Decision

- **Site:** small, pure, unit-tested functions in `server/utils` and `shared/utils`:
  `/sitemap.xml` and `/robots.txt` routes, a redirect middleware, JSON-LD builders
  (Organization, WebSite, BreadcrumbList, FAQPage, BlogPosting), and `usePageSeo()` for every meta
  tag. No new runtime dependencies.
- **Share images:** no runtime rendering. Order: the page's own SEO image → its first hero/banner
  image → the site default from Site settings → none (no image is better than a broken one;
  SVGs are skipped because social networks don't show them).
- **Staging:** `NUXT_PUBLIC_INDEXABLE=false` → robots.txt `Disallow: /`, a robots meta tag and an
  `X-Robots-Tag` header on every response.
- **CMS:** `@payloadcms/plugin-seo` (official, same version as Payload) for the editor experience:
  checklist, character counters, auto-fill and a Google preview. Its fields are placed in our own
  `seo` group, so the data shape did not change. A `redirects` collection, plus a hook that adds a
  301 automatically when a published page or post changes its slug (and re-points older redirects,
  so there are no chains).
- **CI:** `scripts/check-links.mjs` (broken links and SEO basics on every page) and Lighthouse CI
  (SEO ≥ 0.95, accessibility and best practices ≥ 0.9 fail the build; performance warns).

## Consequences

- About 300 lines of our own code to maintain, all covered by tests. No peer-dependency churn on
  Nuxt upgrades.
- Revisit when `@nuxtjs/seo` matches our unhead version: swapping the sitemap/robots routes for the
  modules is mechanical, and the content layer already lists everything they need.
- If a client wants generated share images, render them in the CMS on save (sharp is already
  there) instead of per request on the site.
