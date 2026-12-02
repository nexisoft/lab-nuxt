// GET /api/health → is this web container alive? Used by Docker's HEALTHCHECK, the deploy script
// (rollback if it never turns healthy) and the server's own uptime monitor.
//   /api/health          cheap: answers without touching anything else (liveness)
//   /api/health?deep=1   also checks the CMS (or mock content) can be read (readiness)
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const body = {
    status: 'ok' as 'ok' | 'degraded',
    version: process.env.APP_VERSION || 'dev',
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
    content: undefined as string | undefined,
  }
  if (getQuery(event).deep) {
    try {
      await useContent().getSettings()
      body.content = useContent().name
    } catch {
      body.status = 'degraded'
      body.content = 'unreachable'
      setResponseStatus(event, 503)
    }
  }
  return body
})
