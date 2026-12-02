// POST /api/forms/:id  { data: { field: value }, website?: honeypot, turnstileToken? }
// Spam checks (honeypot, rate limit, Turnstile), then validation against the form the editor built,
// then the CMS stores the submission and sends the form's emails.
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const body = (await readBody(event).catch(() => null)) as {
    data?: Record<string, unknown>
    website?: string
    turnstileToken?: string
  } | null
  if (!body || typeof body.data !== 'object' || body.data === null) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  }

  // Honeypot: a field people can't see. Bots fill it; pretend it worked and drop the message.
  if (body.website) return { ok: true }

  await rateLimit(event, 'form', 5, 600)
  if (!(await verifyTurnstile(event, body.turnstileToken))) {
    throw createError({ statusCode: 403, statusMessage: 'Please complete the spam check and try again.' })
  }

  const content = useContent()
  const form = await content.getForm(id)
  if (!form) throw createError({ statusCode: 404, statusMessage: 'Form not found' })

  const { values, errors } = validateSubmission(form.fields, body.data)
  if (Object.keys(errors).length) {
    throw createError({ statusCode: 422, statusMessage: 'Please check the highlighted fields.', data: { errors } })
  }

  try {
    await content.submitForm(id, values)
  } catch (err) {
    console.error('[forms] could not store submission', err)
    throw createError({ statusCode: 502, statusMessage: 'Could not send your message. Please try again later.' })
  }
  return { ok: true }
})
