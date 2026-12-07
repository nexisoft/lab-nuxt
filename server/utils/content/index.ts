// server/utils/content/index.ts
// useContent() → the configured content source, with Payload responses cached
// (Redis when NUXT_REDIS_URL is set, memory otherwise) until POST /api/_revalidate clears them.
import { mockSource } from './mock'
import { createPayloadSource } from './payload'
import type { ContentSource } from './types'

/** Every cached content entry lives under this storage prefix (see clearContentCache). */
export const CONTENT_CACHE_PREFIX = 'nitro:functions:content'
const MAX_AGE = 60 * 10 // 10 min safety net; saves in Payload clear the cache immediately

let cached: ContentSource | null = null

export function useContent(): ContentSource {
  if (cached) return cached
  const config = useRuntimeConfig()
  if (config.contentSource !== 'payload') return (cached = mockSource)
  if (!config.cmsUrl) throw new Error('NUXT_CONTENT_SOURCE=payload needs NUXT_CMS_URL')

  const source = createPayloadSource({
    apiUrl: config.cmsUrl,
    publicUrl: config.cmsPublicUrl || config.cmsUrl,
    apiSecret: config.cmsApiSecret,
  })
  const opts = (name: string) => ({ name: `content-${name}`, maxAge: MAX_AGE, swr: false })
  cached = {
    ...source, // writes (forms, newsletter) are never cached
    name: 'payload',
    getSettings: defineCachedFunction(source.getSettings, { ...opts('settings'), getKey: () => 'all' }),
    getPresets: defineCachedFunction(source.getPresets, { ...opts('presets'), getKey: () => 'all' }),
    getCampaigns: defineCachedFunction(source.getCampaigns, { ...opts('campaigns'), getKey: () => 'all' }),
    getPage: defineCachedFunction(source.getPage, {
      ...opts('page'),
      getKey: (slug: string) => slug.replace(/\//g, '_'),
    }),
    listPosts: defineCachedFunction(source.listPosts, { ...opts('posts'), getKey: () => 'all' }),
    getPost: defineCachedFunction(source.getPost, { ...opts('post'), getKey: (slug: string) => slug }),
    listCategories: defineCachedFunction(source.listCategories, { ...opts('categories'), getKey: () => 'all' }),
    listCaseStudies: defineCachedFunction(source.listCaseStudies, { ...opts('case-studies'), getKey: () => 'all' }),
    getCaseStudy: defineCachedFunction(source.getCaseStudy, { ...opts('case-study'), getKey: (slug: string) => slug }),
    listServices: defineCachedFunction(source.listServices, { ...opts('services'), getKey: () => 'all' }),
    getService: defineCachedFunction(source.getService, { ...opts('service'), getKey: (slug: string) => slug }),
    listProducts: defineCachedFunction(source.listProducts, { ...opts('products'), getKey: () => 'all' }),
    getProduct: defineCachedFunction(source.getProduct, { ...opts('product'), getKey: (slug: string) => slug }),
    listPages: defineCachedFunction(source.listPages, { ...opts('pages'), getKey: () => 'all' }),
    getRedirects: defineCachedFunction(source.getRedirects, { ...opts('redirects'), getKey: () => 'all' }),
    getForm: defineCachedFunction(source.getForm, { ...opts('form'), getKey: (id: string) => id }),
    getTaxTools: defineCachedFunction(source.getTaxTools, { ...opts('tax-tools'), getKey: () => 'all' }),
  }
  return cached
}

/** Removes every cached content entry. Returns how many were removed. */
export async function clearContentCache(): Promise<number> {
  const storage = useStorage('cache')
  const keys = (await storage.getKeys('nitro:functions')).filter((k) => k.startsWith(CONTENT_CACHE_PREFIX))
  await Promise.all(keys.map((k) => storage.removeItem(k)))
  return keys.length
}
