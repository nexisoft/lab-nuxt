// app/middleware/hero-overlay.global.ts
// Reset before every navigation; pages that start with a banner/slider hero set it again.
export default defineNuxtRouteMiddleware(() => {
  useState('hero-overlay', () => false).value = false
})
