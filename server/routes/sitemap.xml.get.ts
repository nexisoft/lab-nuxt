// GET /sitemap.xml → every indexable page and blog post, built from the content source.
export default defineEventHandler(async (event) => {
  const content = useContent()
  const [pages, posts] = await Promise.all([content.listPages(), content.listPosts()])
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=3600')
  return sitemapXml(sitemapEntries(siteUrl, pages, posts))
})
