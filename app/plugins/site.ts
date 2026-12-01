// app/plugins/site.ts
// Loads site settings + theme once per request on the server, then prints the theme
// as CSS variables in <head>. The client reuses the same state (no second fetch).
import type { ResolvedSite } from '#shared/types/site'

export default defineNuxtPlugin(async () => {
  const site = useState<ResolvedSite | null>('site', () => null)

  if (!site.value) {
    // Pass preview params through (?preset=, ?campaign=, ?at=, ?token=). The API decides if they are allowed.
    const url = useRequestURL()
    const query: Record<string, string> = {}
    for (const key of ['preset', 'campaign', 'at', 'header', 'token']) {
      const value = url.searchParams.get(key)
      if (value) query[key] = value
    }
    site.value = await useRequestFetch()<ResolvedSite>('/api/site', { query })
  }

  const config = useRuntimeConfig()
  const siteName = computed(() => String(config.public.siteName || '').trim() || site.value?.settings.brand.name || '')
  const theme = computed(() => site.value?.theme)
  const css = computed(() => (theme.value ? themeToCss(theme.value) : ''))
  const fontHref = computed(() => (theme.value ? fontStylesheetUrl(theme.value.fonts) : null))

  // Set here (not in app.vue) so the error page gets the same "<page> | <brand>" title.
  useHead({
    titleTemplate: (chunk?: string) => (chunk ? `${chunk} | ${siteName.value}` : siteName.value),
    meta: computed(() => [
      { key: 'description', name: 'description', content: site.value?.settings.brand.description ?? '' },
      ...(site.value?.preview ? [{ key: 'robots', name: 'robots', content: 'noindex, nofollow' }] : []),
    ]),
    htmlAttrs: {
      'data-motion': computed(() => theme.value?.motion),
      'data-btn': computed(() => theme.value?.buttonStyle),
    },
    style: [{ key: 'theme-tokens', innerHTML: css }],
    link: computed(() => (fontHref.value ? [{ key: 'theme-fonts', rel: 'stylesheet', href: fontHref.value }] : [])),
  })
})
