// POST /api/newsletter/confirm  { token } → { status }
// Called from the page the email link opens (after the page loads, so email scanners that
// "click" links don't confirm subscriptions by accident).
export default defineEventHandler(async (event) => {
  const body = (await readBody(event).catch(() => null)) as { token?: unknown } | null
  const token = typeof body?.token === 'string' ? body.token : ''
  await rateLimit(event, 'newsletter-token', 20, 600)
  if (token.length < 20 || token.length > 100) return { status: 'invalid' as const }
  return { status: await useContent().confirmSubscription(token) }
})
