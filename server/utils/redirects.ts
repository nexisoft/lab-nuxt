// server/utils/redirects.ts
// Matches a request path against the redirect list. Pure (unit-tested).
// Paths are compared without a trailing slash and case-insensitively, so /About-Us/ matches /about-us.
import type { Redirect } from '#shared/types/site'

export const normalizePath = (path: string) => {
  const clean = (path.split(/[?#]/)[0] ?? '/').toLowerCase().replace(/\/+$/, '')
  return clean || '/'
}

export function matchRedirect(redirects: Redirect[], path: string): Redirect | null {
  const target = normalizePath(path)
  const hit = redirects.find((r) => normalizePath(r.from) === target)
  // A redirect to itself would loop forever: ignore it.
  if (!hit || (!/^https?:\/\//.test(hit.to) && normalizePath(hit.to) === target)) return null
  return hit
}
