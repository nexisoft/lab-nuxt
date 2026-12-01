# 0003. Free and open-source tools only

Date: 2026-12-01 · Status: Accepted

## Context

The company is small and builds sites for many clients. Per-seat or per-site fees multiply with
every client, and licence limits (revenue caps, seat caps) create surprises later.

## Decision

Use only free, self-hostable, open-source tools. The only accepted costs are the server (VPS) and
domains. Examples: Payload, PostgreSQL, Redis, MinIO, Listmonk, Umami, Uptime Kuma, GlitchTip,
Cloudflare free plan, Bunny Fonts, Let's Encrypt.

## Consequences

- We run and back up more services ourselves; memory limits and monitoring matter (see PLAN.md).
- Email sending at scale is the one exception: company SMTP or a free tier by default,
  Amazon SES (about US$0.10 per 1,000 emails) only for very large newsletters.
- Any new tool needs its licence checked before it is added.
