// server/utils/previewSignature.ts
// Signed preview links: the CMS signs "show campaign X until time T" with a shared secret, and
// the site checks the signature. Editors get a working link without anyone sharing a password,
// and a link stops working when it expires. The signature covers every preview param, so a
// link for one campaign can't be edited into a link for another.
//
// cms/src/lib/preview.ts has the signing half (the CMS image is built without this repo's
// server code); tests/preview-signature.test.ts checks the two stay compatible.
import { createHmac, timingSafeEqual } from 'node:crypto'

/** Query params a preview link may carry, in signing order. */
export const SIGNED_PREVIEW_KEYS = ['preset', 'campaign', 'header', 'at'] as const

export function previewSigningString(params: Record<string, unknown>, exp: number): string {
  const parts = SIGNED_PREVIEW_KEYS.filter((k) => typeof params[k] === 'string' && params[k] !== '').map(
    (k) => `${k}=${params[k]}`,
  )
  return [...parts, `exp=${exp}`].join('&')
}

export function signPreview(params: Record<string, unknown>, exp: number, secret: string): string {
  return createHmac('sha256', secret).update(previewSigningString(params, exp)).digest('base64url')
}

/** True if `query` carries a valid, unexpired signature (exp is epoch seconds). */
export function verifyPreview(query: Record<string, unknown>, secret: string | undefined, now = Date.now()): boolean {
  if (!secret || typeof query.sig !== 'string' || typeof query.exp !== 'string') return false
  const exp = Number(query.exp)
  if (!Number.isInteger(exp) || exp * 1000 < now) return false
  const expected = Buffer.from(signPreview(query, exp, secret))
  const given = Buffer.from(query.sig)
  return expected.length === given.length && timingSafeEqual(expected, given)
}
