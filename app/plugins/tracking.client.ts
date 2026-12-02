// app/plugins/tracking.client.ts
// Loads Google Analytics and the Meta Pixel only after the visitor accepts (see useConsent).
// Nothing here runs on the server, and nothing loads for visitors who decline or haven't chosen.
type Callable = ((...args: unknown[]) => void) & Record<string, unknown>

export default defineNuxtPlugin(() => {
  const { settings, site } = useSite()
  const { choice, restore } = useConsent()
  const router = useRouter()

  if (site.value.preview) return // editors previewing don't count as visitors
  restore()

  const addScript = (src: string) => {
    const s = document.createElement('script')
    s.async = true
    s.src = src
    document.head.appendChild(s)
  }

  function load() {
    if (window.__trackersLoaded) return
    window.__trackersLoaded = true
    const { googleAnalyticsId: ga, metaPixelId: pixel } = settings.value.tracking ?? {}
    const w = window as unknown as Record<string, unknown> & { dataLayer?: unknown[]; gtag?: Callable; fbq?: Callable }

    if (ga) {
      // Standard gtag snippet. GA4 tracks in-app page changes itself (enhanced measurement).
      w.dataLayer = w.dataLayer || []
      const gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments)
      } as Callable
      w.gtag = gtag
      gtag('js', new Date())
      gtag('config', ga)
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`)
    }

    if (pixel) {
      // Standard Meta Pixel snippet, plus a PageView on every in-app navigation.
      const fbq = function (...args: unknown[]) {
        if (typeof fbq.callMethod === 'function') (fbq.callMethod as Callable)(...args)
        else (fbq.queue as unknown[]).push(args)
      } as Callable
      fbq.queue = []
      fbq.loaded = true
      fbq.version = '2.0'
      w.fbq = fbq
      w._fbq = fbq
      addScript('https://connect.facebook.net/en_US/fbevents.js')
      fbq('init', pixel)
      fbq('track', 'PageView')
      router.afterEach(() => fbq('track', 'PageView'))
    }
  }

  watch(choice, (value) => value === 'accepted' && load(), { immediate: true })
})
