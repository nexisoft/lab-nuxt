# 0002. Repo layout: Nuxt at root, Payload in `cms/`

Date: 2026-12-01 · Status: Accepted

## Context

The repo already holds a working Nuxt app that the intern develops on `main`. Payload is a
separate Next.js application. Options: a monorepo (`apps/web`, `apps/cms`) or Nuxt at the root
with Payload in a subfolder.

## Decision

Keep Nuxt at the repo root. Add Payload in `cms/` with its own `package.json` and Dockerfile.
Shared TypeScript types live in `shared/`.

## Consequences

- No file moves for the intern's existing code; fewer merge conflicts between `demo` and `main`.
- Two Docker images from one repo; CI builds both.
- If the repo later needs more apps, moving to `apps/*` workspaces is a mechanical change.
