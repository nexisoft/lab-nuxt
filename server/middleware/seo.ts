// server/middleware/seo.ts
// 1. Redirects: old addresses (editor-made, or created when a page's slug changed) → 301/302.
// 2. Staging: every response says "noindex", so a demo.<domain> copy never shows up in Google.
const SKIP = /^\/(api|_nuxt|__nuxt|_ipx|__)\b|\.[a-z0-9]{2,5}(\?|$)/i

export default defineEventHandler(async (event) => {
  if (!isIndexable(useRuntimeConfig(event).public.indexable)) {
    setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  }

  if ((event.method !== 'GET' && event.method !== 'HEAD') || SKIP.test(event.path)) return
  const redirects = await useContent()
    .getRedirects()
    .catch(() => [])
  const hit = matchRedirect(redirects, event.path)
  if (!hit) return
  const query = event.path.includes('?') ? event.path.slice(event.path.indexOf('?')) : ''
  return sendRedirect(event, hit.to + (hit.to.includes('?') ? '' : query), hit.permanent ? 301 : 302)
})
