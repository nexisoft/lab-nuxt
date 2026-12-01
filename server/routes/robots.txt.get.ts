// GET /robots.txt → "stay out" on staging (NUXT_PUBLIC_INDEXABLE=false), otherwise allow + sitemap.
export default defineEventHandler((event) => {
  const { siteUrl, indexable } = useRuntimeConfig(event).public
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  return robotsTxt(siteUrl, isIndexable(indexable))
})
