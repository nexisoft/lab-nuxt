// cms/src/lib/preview.ts
// Builds signed preview links for the admin's "Preview" button. The site checks the signature
// with the same secret (server/utils/previewSignature.ts), so no password is shared and links expire.
import { createHmac } from 'node:crypto'

const SIGNED_KEYS = ['preset', 'campaign', 'header', 'at'] as const
type PreviewParams = Partial<Record<(typeof SIGNED_KEYS)[number], string>>

export function signPreview(params: PreviewParams, exp: number, secret: string): string {
  const parts = SIGNED_KEYS.filter((k) => params[k]).map((k) => `${k}=${params[k]}`)
  return createHmac('sha256', secret)
    .update([...parts, `exp=${exp}`].join('&'))
    .digest('base64url')
}

/** A link to `path` on the site that shows the preview for `hours`, or null if not configured. */
export function signedPreviewUrl(path: string, params: PreviewParams, hours = 24): string | null {
  const site = process.env.SITE_PUBLIC_URL || process.env.SITE_URL
  const secret = process.env.PREVIEW_SECRET
  if (!site || !secret) return null
  const exp = Math.floor(Date.now() / 1000) + hours * 3600
  const query = new URLSearchParams({ ...params, exp: String(exp), sig: signPreview(params, exp, secret) })
  return `${site.replace(/\/$/, '')}${path}?${query}`
}
