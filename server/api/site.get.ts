// server/api/site.get.ts
// GET /api/site → settings + merged theme + live campaign for this moment.
import type { Campaign, SiteSettings } from '#shared/types/site'
import campaigns from '../data/campaigns.json'
import { presets } from '../data/presets'
import settings from '../data/site.json'

export default defineEventHandler((event) => {
  const preview = getPreviewParams(event)

  const site = resolveSite({
    settings: settings as SiteSettings,
    presets,
    campaigns: campaigns as Campaign[],
    now: preview.at ?? Date.now(),
    presetId: preview.preset,
    forceCampaignId: preview.campaign,
    headerVariant: preview.header,
    preview: preview.enabled,
  })

  if (preview.enabled) {
    markPreview(event)
  } else {
    // Shared caches (Cloudflare, Nitro) may keep this only until the next campaign boundary.
    setResponseHeader(event, 'Cache-Control', `public, max-age=0, s-maxage=${site.cacheSeconds}`)
  }
  return site
})
