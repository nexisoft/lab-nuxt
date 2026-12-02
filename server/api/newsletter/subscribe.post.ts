// POST /api/newsletter/subscribe  { email, source?, website?: honeypot, turnstileToken? }
// Starts double opt-in. Always answers the same way, so it can't reveal who is subscribed.
export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => null)) as {
    email?: unknown
    source?: unknown
    website?: string
    turnstileToken?: string
  } | null
  if (body?.website) return { ok: true }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    throw createError({ statusCode: 422, statusMessage: 'Please enter a valid email address.' })
  }
  await rateLimit(event, 'newsletter', 3, 600)
  if (!(await verifyTurnstile(event, body?.turnstileToken))) {
    throw createError({ statusCode: 403, statusMessage: 'Please complete the spam check and try again.' })
  }

  const source = typeof body?.source === 'string' ? body.source.slice(0, 100) : ''
  try {
    await useContent().subscribe(email, source)
  } catch (err) {
    console.error('[newsletter] could not subscribe', err)
    throw createError({ statusCode: 502, statusMessage: 'Could not subscribe you right now. Please try again later.' })
  }
  return { ok: true }
})
