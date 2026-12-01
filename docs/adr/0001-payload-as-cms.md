# 0001. Payload as the CMS

Date: 2026-12-01 · Status: Accepted

## Context

The boilerplate must let non-technical editors change content, colours, layouts and seasonal
campaigns for any client, small or large, with no licence fees. Candidates: Payload, Directus,
Strapi, hosted CMSs (Sanity, Contentful), Nuxt Content.

## Decision

Use **Payload 3** (MIT licence), self-hosted on PostgreSQL.

- Free for every client regardless of revenue. Directus is free only for organisations under
  US$5M revenue, so larger clients would need a licence.
- The content structure is TypeScript in the repo, so every client gets an identical setup from git.
- Built in for free: blocks field (page builder), globals (settings, theme), drafts, versions,
  scheduled publishing, live preview, roles, localisation. Official plugins: form builder, SEO,
  redirects, search.

## Consequences

- Payload runs on Next.js, so the CMS is a second app with its own Docker image (see 0002).
- Its build peaked at about 860 MB RAM when measured (Payload 3.94, Next 16); still built in CI, never on the server.
- Schema changes need migration files in production; CI must check for them.
