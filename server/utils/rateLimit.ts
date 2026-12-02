// server/utils/rateLimit.ts
// Fixed-window rate limit per visitor IP, kept in the cache storage (Redis when configured, so
// every web container shares the count; memory otherwise). Stops form and signup flooding.
import type { H3Event } from 'h3'

export interface WindowEntry {
  count: number
  resetAt: number
}

/** Pure step: the entry after one more request, and whether that request is allowed. */
export function nextWindow(entry: WindowEntry | null, now: number, limit: number, windowMs: number) {
  const fresh = !entry || entry.resetAt <= now
  const next: WindowEntry = fresh ? { count: 1, resetAt: now + windowMs } : { ...entry, count: entry.count + 1 }
  return { entry: next, allowed: next.count <= limit, retryAfter: Math.ceil((next.resetAt - now) / 1000) }
}

/**
 * The visitor's IP. Behind one reverse proxy (Nginx Proxy Manager), the proxy appends the real address
 * as the LAST X-Forwarded-For entry; earlier entries come from the visitor and can be faked, so a bot
 * could otherwise dodge the rate limit by sending a new fake address each time.
 */
export function clientIp(forwardedFor: string | undefined, socketIp: string | undefined): string {
  const last = forwardedFor?.split(',').at(-1)?.trim()
  return last || socketIp || 'unknown'
}

/** Throws 429 when the visitor went over `limit` requests in `windowSeconds`. */
export async function rateLimit(event: H3Event, name: string, limit: number, windowSeconds: number) {
  const ip = clientIp(getRequestHeader(event, 'x-forwarded-for'), getRequestIP(event))
  const key = `ratelimit:${name}:${ip.replace(/[^a-zA-Z0-9.:]/g, '_')}`
  const storage = useStorage('cache')
  const now = Date.now()
  const result = nextWindow(await storage.getItem<WindowEntry>(key), now, limit, windowSeconds * 1000)
  await storage.setItem(key, result.entry, { ttl: windowSeconds })
  if (!result.allowed) {
    setResponseHeader(event, 'Retry-After', result.retryAfter)
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please wait a few minutes and try again.' })
  }
}
