// server/api/_revalidate.post.ts
// Called by Payload after every save (cms/src/hooks/revalidate.ts) to drop cached CMS data.
import { timingSafeEqual } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const expected = useRuntimeConfig(event).revalidateSecret
  const given = getHeader(event, 'x-revalidate-secret') ?? ''
  const ok =
    typeof expected === 'string' &&
    expected.length > 0 &&
    given.length === expected.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  if (!ok) throw createError({ statusCode: 401, statusMessage: 'Invalid revalidate secret' })

  const removed = await clearContentCache()
  return { ok: true, removed }
})
