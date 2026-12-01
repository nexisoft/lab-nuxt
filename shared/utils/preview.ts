// shared/utils/preview.ts
// Query params that switch on preview. The page forwards them to the API, which decides if
// they are allowed (dev, a signed link, or the preview token).
export const PREVIEW_QUERY_KEYS = ['preset', 'campaign', 'header', 'at', 'token', 'exp', 'sig'] as const

export function pickPreviewQuery(source: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of PREVIEW_QUERY_KEYS) {
    const value = source[key]
    if (typeof value === 'string' && value) out[key] = value
  }
  return out
}
