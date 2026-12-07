// app/composables/useSite.ts
// One place every component reads brand, menus, contact details and the live theme from.
import type { ResolvedSite } from '#shared/types/site'
import { contactHours } from '#shared/utils/hours'
import { phoneNumbers } from '#shared/utils/phone'
import { whatsappUrl } from '#shared/utils/whatsapp'

export function useSite() {
  const config = useRuntimeConfig()
  const state = useState<ResolvedSite | null>('site')

  const site = computed(() => {
    if (!state.value) throw new Error('Site settings not loaded: app/plugins/site.ts must run first')
    return state.value
  })

  const settings = computed(() => site.value.settings)

  /** Always the name editors set in Site settings → Brand. */
  const siteName = computed<string>(() => settings.value.brand.name)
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
    /** The phone numbers (one or two), for lists of contact details. */
    phones: computed(() => phoneNumbers(settings.value.contact)),
    /** Opening hours as one sentence ("Monday to Friday, 9 am to 5 pm"), or "" if none are set. */
    hours: computed(() => contactHours(settings.value.contact)),
    /** wa.me chat link, or null when no WhatsApp number is set. */
    whatsapp: computed(() => whatsappUrl(settings.value.contact.whatsapp, settings.value.contact.whatsappMessage)),
    socials: computed(() => settings.value.socials),
    cta: computed(() => settings.value.cta),
  }
}
