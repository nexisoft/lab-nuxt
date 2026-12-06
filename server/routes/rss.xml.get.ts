// GET /rss.xml → the 20 newest blog posts as an RSS feed.
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [settings, posts] = await Promise.all([content.getSettings(), content.listPosts()])
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  setResponseHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=3600')
  return rssXml({
    siteUrl,
    title: `${settings.brand.name} blog`,
    description: settings.brand.description,
    posts,
  })
})
