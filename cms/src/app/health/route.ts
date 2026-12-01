// GET /health → used by Docker health checks (M8).
export const GET = () => Response.json({ ok: true })
