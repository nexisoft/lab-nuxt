// server/api/pages/[...slug].get.ts
// GET /api/pages/:slug → one page and its ordered blocks, or 404.
// Dated content (hero slides) is filtered for "now", or for the preview date (?at=).
import type { Block, Page } from '#shared/types/site'
import { visibleSlides } from '#shared/utils/slides'

const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || 'home'
  const content = useContent()
  const page = SLUG.test(slug) ? await content.getPage(slug) : null

  if (!page) {
    // In-app navigation to an old address never reaches the redirect middleware: tell the page where to go.
    const redirect = matchRedirect(await content.getRedirects().catch(() => []), `/${slug}`)
    throw createError({ statusCode: 404, statusMessage: 'Page not found', data: { path: `/${slug}`, redirect } })
  }

  const preview = getPreviewParams(event)
  const now = preview.at ?? Date.now()
  if (preview.enabled) markPreview(event)
  else setResponseHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=60')

  // Simple placeholders so copy can mention the brand without hard-coding it.
  const siteName = useRuntimeConfig(event).public.siteName || (await content.getSettings()).brand.name
  const resolved = JSON.parse(JSON.stringify(page).replaceAll('{{siteName}}', jsonEscape(siteName))) as Page
  return { ...resolved, blocks: resolved.blocks.map((block) => filterDated(block, now)) }
})

function filterDated(block: Block, now: number): Block {
  if (block.type === 'hero' && block.slides) return { ...block, slides: visibleSlides(block.slides, now) }
  return block
}

function jsonEscape(value: string): string {
  return JSON.stringify(value).slice(1, -1)
}
