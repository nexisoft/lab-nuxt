// shared/utils/slides.ts
import type { HeroSlide } from '../types/site'

/** Slides that should show at `now`: no dates = always; showUntil is exclusive. */
export function visibleSlides(slides: HeroSlide[], now: number): HeroSlide[] {
  return slides.filter((slide) => {
    const from = slide.showFrom ? Date.parse(slide.showFrom) : Number.NEGATIVE_INFINITY
    const until = slide.showUntil ? Date.parse(slide.showUntil) : Number.POSITIVE_INFINITY
    if (Number.isNaN(from) || Number.isNaN(until)) return false
    return from <= now && now < until
  })
}
