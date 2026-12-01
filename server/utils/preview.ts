// server/utils/preview.ts
// Preview lets an editor see a preset, a campaign or a future date before it goes live.
// Allowed in dev, in production with a signed link from the CMS (NUXT_PREVIEW_SECRET, see
// previewSignature.ts), or with the shared NUXT_PREVIEW_TOKEN.
import type { H3Event } from 'h3'

import type { HeaderVariant } from '#shared/types/site'

const HEADERS: HeaderVariant[] = ['simple', 'centered', 'split', 'minimal']

export interface PreviewParams {
  enabled: boolean
  preset?: string
  header?: HeaderVariant
  campaign?: string
  /** Simulated "now" (epoch ms). */
  at?: number
}

export function getPreviewParams(event: H3Event): PreviewParams {
  const query = getQuery(event)
  const config = useRuntimeConfig(event)
  const token = config.previewToken
  const allowed =
    import.meta.dev ||
    (typeof token === 'string' && token.length > 0 && query.token === token) ||
    verifyPreview(query, config.previewSecret)

  const str = (v: unknown) => (typeof v === 'string' && v.length > 0 && v.length < 100 ? v : undefined)
  const preset = str(query.preset)
  const campaign = str(query.campaign)
  const header = HEADERS.find((h) => h === query.header)
  const atRaw = str(query.at)
  const at = atRaw && !Number.isNaN(Date.parse(atRaw)) ? Date.parse(atRaw) : undefined

  const enabled = allowed && Boolean(preset || campaign || at || header)
  return enabled ? { enabled, preset, campaign, at, header } : { enabled: false }
}

/** Preview responses must never be cached or indexed. */
export function markPreview(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
}
