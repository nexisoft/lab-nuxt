// GET /health → used by Docker's HEALTHCHECK, the deploy script and the server's uptime monitor.
// Cheap on purpose: answers without a database query, so a slow database can't make it flap.
// 503 while Payload is still starting (pending migrations run then; see src/instrumentation.ts),
// and for good if it failed to start, so a broken release never reports healthy.
export const dynamic = 'force-dynamic'

type StartState = { ready: boolean; error?: string }

export const GET = () => {
  const start = (globalThis as typeof globalThis & { __cmsStart?: StartState }).__cmsStart
  // No start state: instrumentation did not run (e.g. some test set-ups). Same as before: healthy.
  const ready = start?.ready ?? true
  return Response.json(
    {
      ok: ready,
      ...(ready ? {} : { status: start?.error ? 'failed to start' : 'starting' }),
      version: process.env.APP_VERSION || 'dev',
      uptimeSeconds: Math.round(process.uptime()),
    },
    { status: ready ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  )
}
