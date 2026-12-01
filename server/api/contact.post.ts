// server/api/contact.post.ts
// POST /api/contact → stores a lead in Supabase.
// 422 = invalid fields, 503 = Supabase not configured, 500 = storage failed.
import type { LeadInput } from '#shared/utils/lead'

export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<LeadInput>>(event)

  const errors = validateLead(body)
  if (Object.keys(errors).length) {
    throw createError({ statusCode: 422, statusMessage: 'Please check the highlighted fields.', data: { errors } })
  }

  const client = getSupabaseAdmin(event)
  if (!client) {
    throw createError({ statusCode: 503, statusMessage: 'The contact form is not configured yet.' })
  }

  const { data, error } = await client
    .from('leads')
    .insert({ name: body.name!.trim(), email: body.email!.trim(), message: body.message?.trim() || null })
    .select()
    .single()

  if (error) {
    // Log the real reason on the server; never send database errors to visitors.
    console.error('[contact] Supabase insert failed:', error.message)
    throw createError({ statusCode: 500, statusMessage: 'Could not send your message. Please try again later.' })
  }

  return { ok: true, lead: data }
})
