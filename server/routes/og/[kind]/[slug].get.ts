// GET /og/<blog|work|services|products>/<slug>.png → the share image for a post, case study, service
// or product (server/utils/shareImage.ts). Pages link it with ?v=<card hash> (usePageSeo): when v matches the
// card as it is now, browsers and caches may keep the image for a year; otherwise for five minutes.
// The last few images stay in memory, so a link shared in a busy group is drawn once.
const KEEP = 30
const drawn = new Map<string, Buffer>()

export default defineEventHandler(async (event) => {
  const kind = getRouterParam(event, 'kind')
  const slug = decodeURIComponent(getRouterParam(event, 'slug') ?? '').replace(/\.png$/, '')
  if (!isShareKind(kind) || !slug) throw createError({ statusCode: 404, statusMessage: 'Not found' })

  const content = useContent()
  const load = {
    blog: content.getPost,
    work: content.getCaseStudy,
    services: content.getService,
    products: content.getProduct,
  }[kind]
  const item = await load(slug)
  if (!item) throw createError({ statusCode: 404, statusMessage: 'Not found' })

  const [settings, presets, campaigns] = await Promise.all([
    content.getSettings(),
    content.getPresets(),
    content.getCampaigns(),
  ])
  const site = resolveSite({ settings, presets, campaigns, now: Date.now() })
  const card = shareCard({
    brand: settings.brand.name,
    siteUrl: String(useRuntimeConfig(event).public.siteUrl || 'http://localhost:3000'),
    theme: site.theme,
    title: item.title,
    eyebrow: shareEyebrow(kind, item),
  })
  const version = shareCardVersion(card)

  let png = drawn.get(version)
  if (png) {
    drawn.delete(version)
  } else {
    const fonts = useStorage('assets:og-fonts')
    png = await renderShareImage(card, async (file) => {
      const data = await fonts.getItemRaw<Uint8Array>(file)
      if (!data) throw new Error(`[og] missing font ${file}`)
      return data
    })
  }
  drawn.set(version, png)
  if (drawn.size > KEEP) drawn.delete(drawn.keys().next().value!)

  setResponseHeader(event, 'Content-Type', 'image/png')
  setResponseHeader(
    event,
    'Cache-Control',
    getQuery(event).v === version ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
  )
  return png
})
