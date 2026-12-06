// app/plugins/site.ts
// Loads site settings + theme once per request on the server, then prints the theme
// as CSS variables in <head>. The client reuses the same state (no second fetch).
import type { ResolvedSite } from '#shared/types/site'

export default defineNuxtPlugin(async () => {
  const site = useState<ResolvedSite | null>('site', () => null)

  if (!site.value) {
    // Pass preview params through (?preset=, ?campaign=, ?at=, signed links ...). The API decides if they are allowed.
    const query = pickPreviewQuery(Object.fromEntries(useRequestURL().searchParams))
    site.value = await useRequestFetch()<ResolvedSite>('/api/site', { query })
  }

  const config = useRuntimeConfig()
  const siteName = computed(() => site.value?.settings.brand.name ?? '')
  const theme = computed(() => site.value?.theme)
  const css = computed(() => (theme.value ? themeToCss(theme.value) : ''))
  const fontHrefs = computed(() => (theme.value ? fontStylesheets(theme.value.fonts, theme.value.typography) : []))
  const favicon = computed(() => site.value?.logo.favicon?.src)
  // The app icon, or else the favicon unless it is an SVG: iPhones ignore SVG home-screen icons, and
  // without a link they fetch /apple-touch-icon.png themselves.
  const touchIcon = computed(
    () =>
      site.value?.settings.brand.appIcon?.src ??
      (favicon.value && !/\.svg(?:[?#]|$)/i.test(favicon.value) ? favicon.value : null),
  )

  // Set here (not in app.vue) so the error page gets the same "<page> | <brand>" title.
  // Site-wide structured data: the business and the website (pages add their own on top).
  const siteJsonLd = computed(() => {
    if (!site.value) return ''
    const url = String(config.public.siteUrl)
    const logo = site.value.logo.image
    return jsonLdScript([organizationLd(site.value.settings, url, logo), websiteLd(site.value.settings, url)])
  })
  const noindex = computed(() => site.value?.preview || !isIndexable(config.public.indexable))
  const verification = computed(() => site.value?.settings.seo?.googleVerification)

  useHead({
    titleTemplate: (chunk?: string) => (chunk ? `${chunk} | ${siteName.value}` : siteName.value),
    meta: computed(() => [
      { key: 'description', name: 'description', content: site.value?.settings.brand.description ?? '' },
      // Preview links and staging must never be indexed.
      ...(noindex.value ? [{ key: 'robots', name: 'robots', content: 'noindex, nofollow' }] : []),
      ...(verification.value
        ? [{ key: 'google-verification', name: 'google-site-verification', content: verification.value }]
        : []),
    ]),
    htmlAttrs: {
      'data-motion': computed(() => theme.value?.motion),
      'data-btn': computed(() => theme.value?.buttonStyle),
      'data-type': computed(() => theme.value?.typography ?? 'standard'),
    },
    style: [{ key: 'theme-tokens', innerHTML: css }],
    script: computed(() => [
      { key: 'ld-site', type: 'application/ld+json', innerHTML: siteJsonLd.value },
      // Umami: visit counts without cookies, so no consent banner is needed. Off for previews.
      ...(config.public.umamiSrc && config.public.umamiWebsiteId && !site.value?.preview
        ? [
            {
              key: 'umami',
              src: String(config.public.umamiSrc),
              defer: true,
              'data-website-id': String(config.public.umamiWebsiteId),
              'data-do-not-track': 'true',
            },
          ]
        : []),
    ]),
    link: computed(() => [
      // Heading and body fonts, served by this site (modules/fonts.ts).
      ...fontHrefs.value.map((href, i) => ({ key: `theme-font-${i}`, rel: 'stylesheet' as const, href })),
      // Name, icon and colours for "Add to Home Screen" (server/routes/manifest.webmanifest.get.ts).
      { key: 'manifest', rel: 'manifest' as const, href: '/manifest.webmanifest' },
      // Lets feed readers find the blog (server/routes/rss.xml.get.ts).
      {
        key: 'rss',
        rel: 'alternate' as const,
        type: 'application/rss+xml',
        title: `${siteName.value} blog`,
        href: '/rss.xml',
      },
      // Seasonal or uploaded favicon; without one the browser uses /favicon.ico.
      ...(favicon.value ? [{ key: 'favicon', rel: 'icon' as const, href: favicon.value }] : []),
      // The same icon for "Add to Home Screen" on iPhone and iPad, unless it is an SVG.
      ...(touchIcon.value
        ? [{ key: 'apple-touch-icon', rel: 'apple-touch-icon' as const, href: touchIcon.value }]
        : []),
    ]),
  })
})
