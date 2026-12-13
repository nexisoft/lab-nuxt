// cms/src/hooks/revalidate.ts
// After every save or delete, tell the Nuxt site to drop its cached CMS data,
// so edits show on the site within seconds. Failures are logged, never block the save.
// Bulk writes (one-time content updates) pass context.skipRevalidate: the site's cache starts empty
// after the deploy that runs them anyway.
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

async function notifySite(source: string, logger: { warn: (msg: string) => void }) {
  const url = process.env.SITE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/api/_revalidate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
      body: JSON.stringify({ source }),
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) logger.warn(`[revalidate] site answered ${res.status} for ${source}`)
  } catch (err) {
    logger.warn(`[revalidate] could not reach ${url}: ${(err as Error).message}`)
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ collection, req, doc, context }) => {
  if (!context.skipRevalidate) await notifySite(collection.slug, req.payload.logger)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ collection, req, doc, context }) => {
  if (!context.skipRevalidate) await notifySite(collection.slug, req.payload.logger)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = async ({ global, req, doc, context }) => {
  if (!context.skipRevalidate) await notifySite(global.slug, req.payload.logger)
  return doc
}

export const revalidateHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
}
