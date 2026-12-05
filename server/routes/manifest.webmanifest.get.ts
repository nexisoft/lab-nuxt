// server/routes/manifest.webmanifest.get.ts
// GET /manifest.webmanifest → name, icon and colours for "Add to Home Screen" (shared/utils/manifest.ts).
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [settings, presets, campaigns] = await Promise.all([
    content.getSettings(),
    content.getPresets(),
    content.getCampaigns(),
  ])
  const site = resolveSite({ settings, presets, campaigns, now: Date.now() })
  setResponseHeader(event, 'Content-Type', 'application/manifest+json')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  // A string, so the content type above is kept (an object would be sent as application/json).
  return JSON.stringify(webManifest(site))
})
