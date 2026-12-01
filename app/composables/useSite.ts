// app/composables/useSite.ts
// One place every component reads brand, menus, contact details and the live theme from.
import type { ResolvedSite } from '#shared/types/site'

export function useSite() {
  const config = useRuntimeConfig()
  const state = useState<ResolvedSite | null>('site')

  const site = computed(() => {
    if (!state.value) throw new Error('Site settings not loaded: app/plugins/site.ts must run first')
    return state.value
  })

  const settings = computed(() => site.value.settings)

  /** Env override (NUXT_PUBLIC_SITE_NAME) wins, otherwise the CMS brand name. */
  const siteName = computed<string>(() => String(config.public.siteName || '').trim() || settings.value.brand.name)
  const siteUrl = computed<string>(() => String(config.public.siteUrl || 'http://localhost:3000').replace(/\/$/, ''))

  return {
    site,
    settings,
    siteName,
    siteUrl,
    brand: computed(() => settings.value.brand),
    nav: computed(() => settings.value.nav),
    footerLinks: computed(() => settings.value.footerLinks),
    contact: computed(() => settings.value.contact),
    socials: computed(() => settings.value.socials),
    cta: computed(() => settings.value.cta),
  }
}
