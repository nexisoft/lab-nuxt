// server/utils/redirects.ts
// Matches a request path against the redirect list. Pure (unit-tested).
// Paths are compared without a trailing slash and case-insensitively, so /About-Us/ matches /about-us.
import type { Redirect } from '#shared/types/site'

// Scripts, styles, images and fonts never need a redirect lookup. Old page addresses that have an
// extension (/about.php, /services.html, /sitemap.php, /profile.pdf) do: they are what an old
// website leaves behind.
const ASSET =
  /^\/(api|_nuxt|__nuxt|_ipx|__)\b|\.(?:m?js|css|map|json|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|txt|xml|webmanifest)(?:\?|$)/i
export const isAssetPath = (path: string) => ASSET.test(path)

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
