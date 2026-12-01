// cms/src/hooks/redirectOnSlugChange.ts
// When a published page or post gets a new slug, the old address keeps working:
//   1. add a 301 from the old path to the new one
//   2. re-point older redirects that went to the old path (no redirect chains)
//   3. remove a redirect *from* the new path, which would now hide the page
import type { CollectionAfterChangeHook, PayloadRequest } from 'payload'

const pathFor = (prefix: string, slug: string) => (prefix === '' && slug === 'home' ? '/' : `${prefix}/${slug}`)

async function moveAddress(req: PayloadRequest, from: string, to: string) {
  const { payload } = req
  const existing = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, req })
  if (existing.docs[0]) {
    await payload.update({ collection: 'redirects', id: existing.docs[0].id, data: { to, type: '301' }, req })
  } else {
    await payload.create({ collection: 'redirects', data: { from, to, type: '301' }, req })
  }
  await payload.update({ collection: 'redirects', where: { to: { equals: from } }, data: { to }, req })
  await payload.delete({ collection: 'redirects', where: { from: { equals: to } }, req })
  payload.logger.info(`[redirects] ${from} → ${to}`)
}

/** `prefix` is the URL part before the slug: '' for pages, '/blog' for posts. */
export const redirectOnSlugChange =
  (prefix: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req, operation }) => {
    const wasLive = previousDoc?._status === 'published'
    if (operation !== 'update' || !wasLive || doc._status !== 'published') return doc
    if (!previousDoc.slug || previousDoc.slug === doc.slug) return doc
    try {
      await moveAddress(req, pathFor(prefix, previousDoc.slug), pathFor(prefix, doc.slug))
    } catch (err) {
      // Never block the save over a redirect; log it so it can be added by hand.
      req.payload.logger.error(`[redirects] could not add a redirect: ${(err as Error).message}`)
    }
    return doc
  }
