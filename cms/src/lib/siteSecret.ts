// cms/src/lib/siteSecret.ts
// The Nuxt site calls a few write endpoints (form submissions, newsletter signups) on behalf of
// visitors, after its own spam checks. It proves who it is with a shared secret header, so nobody
// can skip those checks by posting to the CMS directly. SITE_API_SECRET here = NUXT_CMS_API_SECRET on the site.
import { timingSafeEqual } from 'node:crypto'
import type { Access, PayloadRequest } from 'payload'

export function fromSite(req: Pick<PayloadRequest, 'headers'>): boolean {
  const expected = process.env.SITE_API_SECRET
  const given = req.headers.get('x-site-secret')
  if (!expected || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/** Logged-in editors (admin panel) or the website. */
export const siteOrUser: Access = ({ req }) => Boolean(req.user) || fromSite(req)
