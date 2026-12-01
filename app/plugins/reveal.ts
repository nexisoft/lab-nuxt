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
          entry.target.classList.add('is-revealed')
          observer?.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    )
    return observer
  }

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
        el.classList.add('is-revealed')
        return
      }
      getObserver().observe(el)
    },
    unmounted(el) {
      observer?.unobserve(el)
    },
  })
})
