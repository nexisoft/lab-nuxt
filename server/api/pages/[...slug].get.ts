// server/api/pages/[...slug].get.ts
// GET /api/pages/:slug → one page and its ordered blocks, or 404.
import type { Page } from '#shared/types/site'
import { pages } from '../../data/pages'
import settings from '../../data/site.json'

const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug') || 'home'
  const page = SLUG.test(slug) ? pages[slug] : undefined

  if (!page) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found', data: { path: `/${slug}` } })
  }

  // Simple placeholders so copy can mention the brand without hard-coding it.
  const siteName = useRuntimeConfig(event).public.siteName || settings.brand.name
  return JSON.parse(JSON.stringify(page).replaceAll('{{siteName}}', jsonEscape(siteName))) as Page
})

function jsonEscape(value: string): string {
  return JSON.stringify(value).slice(1, -1)
}
