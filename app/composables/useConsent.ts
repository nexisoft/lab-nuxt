// app/composables/useConsent.ts
// Consent for tracking scripts (Google Analytics, Meta Pixel) set in Site settings → Marketing.
// No tracking IDs → no banner and nothing to consent to (Umami counts visits without cookies).
// The choice is stored per set of trackers: adding a new one asks visitors again.
export type ConsentChoice = 'accepted' | 'declined'
const STORAGE_KEY = 'consent'

export function useConsent() {
  const { settings } = useSite()
  const trackers = computed(() => {
    const t = settings.value.tracking
    return [t?.googleAnalyticsId && 'google-analytics', t?.metaPixelId && 'meta-pixel'].filter(Boolean).join(',')
  })
  const needsConsent = computed(() => trackers.value.length > 0)
  const choice = useState<ConsentChoice | null>('consent-choice', () => null)
  const open = useState('consent-open', () => false)

  /** Read the saved choice (browser only). Opens the banner when there is none for these trackers. */
  function restore() {
    if (!needsConsent.value) return
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as {
        choice: ConsentChoice
        trackers: string
      } | null
      if (saved && saved.trackers === trackers.value) choice.value = saved.choice
      else open.value = true
    } catch {
      open.value = true
    }
  }

  function decide(value: ConsentChoice) {
    choice.value = value
    open.value = false
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ choice: value, trackers: trackers.value, at: Date.now() }))
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
    // Declining after accepting: scripts already loaded can't be unloaded; a reload clears them.
    if (value === 'declined' && import.meta.client && window.__trackersLoaded) window.location.reload()
  }

  return { needsConsent, choice, open, restore, decide, reopen: () => (open.value = true) }
}

declare global {
  interface Window {
    __trackersLoaded?: boolean
  }
}
