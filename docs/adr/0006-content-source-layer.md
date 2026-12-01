# 0006. Content source layer (mock or Payload)

Date: 2026-12-01 · Status: Accepted

## Context

Phase 1 built the site on JSON files. Phase 2 moves content into Payload. We want the site to
keep working without a CMS (tests, CI, offline work, the intern's machine) and avoid scattering
Payload's response format across components.

## Decision

- `server/utils/content/` defines one interface, `ContentSource`: `getSettings`, `getPresets`,
  `getCampaigns`, `getPage`, `listPosts`, `getPost`.
- Two implementations: `mock` (server/data JSON, default) and `payload` (REST API).
  `NUXT_CONTENT_SOURCE=payload` switches.
- A pure mapper turns Payload documents into the shared types (drops nulls, renames
  `blockType` → `type`, rewrites media URLs to `NUXT_CMS_PUBLIC_URL`). It is unit-tested
  against real API responses saved in `tests/fixtures/`.
- Payload responses are cached with Nitro cached functions (Redis when `NUXT_REDIS_URL` is set).
  Payload `afterChange`/`afterDelete` hooks call `POST /api/_revalidate` (shared secret) to clear
  them, so edits show in under a second. A 10-minute expiry is the safety net.
- Theme resolution (preset → overrides → campaigns) stays per request, so campaigns still switch
  at the exact minute even when CMS data is cached.

## Consequences

- Components and pages never see Payload's format; a CMS change breaks in one file and its tests.
- When the CMS schema changes, refresh the fixtures (see cms/README) and fix the mapper first.
- The mock data and the seed stay in sync: `npm run seed` in `cms/` loads the same JSON.
