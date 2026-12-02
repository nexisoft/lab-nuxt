// server/utils/turnstile.ts
// Optional Cloudflare Turnstile check (free, usually invisible, no tracking cookies).
// Off unless NUXT_TURNSTILE_SECRET is set; the honeypot and rate limit work either way.
import type { H3Event } from 'h3'

export async function verifyTurnstile(event: H3Event, token: unknown): Promise<boolean> {
  const secret = useRuntimeConfig(event).turnstileSecret
  if (!secret) return true
  if (typeof token !== 'string' || !token) return false
  try {
    const res = await $fetch<{ success: boolean }>('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: {
        secret,
        response: token,
        remoteip: clientIp(getRequestHeader(event, 'x-forwarded-for'), getRequestIP(event)),
      },
      timeout: 5000,
    })
    return res.success
  } catch {
    return false // fail closed: if Cloudflare can't confirm, treat it as a bot
  }
}
