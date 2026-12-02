// POST /api/newsletter/subscribe  { email, source?, website?: honeypot, turnstileToken? }
// Starts double opt-in ("pending"), or subscribes at once when confirmation is switched off ("confirmed").
// The answer never depends on whether the address was already on the list.
export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => null)) as {
    email?: unknown
    source?: unknown
    website?: string
    turnstileToken?: string
  } | null
  if (body?.website) return { ok: true, status: 'pending' as const }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    throw createError({ statusCode: 422, statusMessage: 'Please enter a valid email address.' })
  }
  await rateLimit(event, 'newsletter', 3, 600)
  if (!(await verifyTurnstile(event, body?.turnstileToken))) {
    throw createError({ statusCode: 403, statusMessage: 'Please complete the spam check and try again.' })
  }

  const source = typeof body?.source === 'string' ? body.source.slice(0, 100) : ''
  let status: 'pending' | 'confirmed'
  try {
    status = await useContent().subscribe(email, source)
  } catch (err) {
    console.error('[newsletter] could not subscribe', err)
    throw createError({ statusCode: 502, statusMessage: 'Could not subscribe you right now. Please try again later.' })
  }
  return { ok: true, status }
})
