// app/plugins/reveal.ts
// v-reveal="'fade-up'" → element animates in when scrolled into view.
// ~1 KB, no animation library. Respects prefers-reduced-motion and the theme's motion level.
import type { RevealPreset } from '#shared/types/site'

export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | null = null

  const getObserver = () => {
    observer ??= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-revealed', '')
          observer?.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    )
    return observer
  }

  // main.css shows every hidden element after 3 s, in case scripts never run. Once the app is up
  // (in time), that safety net is switched off (html.reveal-ready) so sections further down still
  // animate when scrolled to. Every element is watched here, including those inside blocks whose
  // scripts load later (lazy hydration), so they never wait for their chunk to appear. On a slow
  // start the safety net has already shown everything, and it stays that way. "Revealed" is an
  // attribute, not a class: it can be set before a block hydrates without upsetting hydration.
  nuxtApp.hook('app:mounted', () => {
    const root = document.documentElement
    if (performance.now() > 2800 || root.dataset.motion === 'none') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    root.classList.add('reveal-ready')
    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])')) {
      getObserver().observe(el)
    }
  })

  nuxtApp.vueApp.directive<HTMLElement, RevealPreset | 'none' | undefined>('reveal', {
    // Rendered on the server so content is hidden from the first paint (only when JS runs; see main.css).
    getSSRProps(binding) {
      return binding.value === 'none' ? {} : { 'data-reveal': binding.value ?? 'fade-up' }
    },
    mounted(el, binding) {
      if (binding.value === 'none') return
      el.dataset.reveal = binding.value ?? 'fade-up'
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced || document.documentElement.dataset.motion === 'none') {
        el.setAttribute('data-revealed', '')
        return
      }
      getObserver().observe(el)
    },
    unmounted(el) {
      observer?.unobserve(el)
    },
  })
})
