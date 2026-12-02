# 0004. Optional services must not crash the site

Date: 2026-12-01 · Status: Accepted

## Context

The `@nuxtjs/supabase` module created its client on every page render. Without Supabase keys,
every page returned 500, including the home page, so a fresh clone could not run.

## Decision

A service that only one feature needs is created lazily inside that feature and checked first.
If it is not configured, that feature returns a clear error (503) and the rest of the site works.

Applied first to Supabase: the module was removed; `server/utils/supabase.ts` creates a client
only when `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_SERVICE_KEY` are set, and `POST /api/contact`
returns 503 otherwise. Supabase itself is replaced by Payload forms in M7.

Update (M7): Supabase is gone. The same rule now covers SMTP (console without it), Turnstile,
Listmonk and Umami: each is off until its settings are present, and the site works without them.

## Consequences

- `npm ci && npm run dev` works with no secrets.
- Each optional feature needs its own "not configured" path, which should be tested.
