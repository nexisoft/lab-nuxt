// cms/src/instrumentation.ts
// Next.js calls register() once when the server starts. Starting Payload here, not on the first
// request, runs pending migrations (one-time content updates included) straight away. /health
// answers 503 until that has finished, so `docker compose up --wait` and the deploy script wait for
// it, and a migration that fails leaves the release unhealthy, which makes the deploy roll back.
type StartState = { ready: boolean; error?: string }

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const g = globalThis as typeof globalThis & { __cmsStart?: StartState }
  g.__cmsStart = { ready: false }
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  // Not awaited: the server answers /health (503, "starting") while Payload starts.
  getPayload({ config })
    .then(() => {
      g.__cmsStart = { ready: true }
    })
    .catch((err: unknown) => {
      g.__cmsStart = { ready: false, error: err instanceof Error ? err.message : String(err) }
      console.error('[start] Payload did not start:', err)
    })
}
