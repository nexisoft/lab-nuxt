// GET /health → used by Docker's HEALTHCHECK, the deploy script and the server's uptime monitor.
// Cheap on purpose: answers without a database query, so a slow database can't make it flap.
export const dynamic = 'force-dynamic'

export const GET = () =>
  Response.json(
    { ok: true, version: process.env.APP_VERSION || 'dev', uptimeSeconds: Math.round(process.uptime()) },
    { headers: { 'cache-control': 'no-store' } },
  )
