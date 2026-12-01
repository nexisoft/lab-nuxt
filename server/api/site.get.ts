// server/api/site.get.ts
// GET /api/site → settings + merged theme + live campaign for this moment.
export default defineEventHandler(async (event) => {
  const preview = getPreviewParams(event)
  const content = useContent()
  const [settings, presets, campaigns] = await Promise.all([
    content.getSettings(),
    content.getPresets(),
    content.getCampaigns(),
  ])

  const site = resolveSite({
    settings,
    presets,
    campaigns,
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
