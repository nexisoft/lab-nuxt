# 0005. Design tokens as CSS variables

Date: 2026-12-01 · Status: Accepted

## Context

Editors must change colours, fonts, corner radius, spacing, button style and motion without a
rebuild, and seasonal campaigns must override parts of the look on exact dates. Tailwind
generates classes at build time, so it cannot read values that arrive from the CMS per request.

## Decision

- The look is a set of **tokens** (`shared/types/site.ts` → `ThemeTokens`).
- `GET /api/site` merges preset → site overrides → live campaigns and returns the final tokens.
- `app/plugins/site.ts` prints them as `--ds-*` CSS variables in `<head>` during server rendering.
- `main.css` maps Tailwind classes to those variables with `@theme inline`
  (`bg-primary` → `var(--ds-primary)`).
- Components use semantic classes only. `npm run lint:tokens` fails CI on palette classes
  (`bg-indigo-600`) or hex colours. Decorations are the only exception (the Kenyan flag).

## Consequences

- A token change shows on the next request, with no flash and no rebuild.
- Opacity variants (`bg-primary/10`) still work because Tailwind v4 uses `color-mix()`.
- Fonts are limited to an approved list loaded from Bunny Fonts.
- Contrast is tested: every preset and campaign must pass WCAG AA in light and dark mode.
