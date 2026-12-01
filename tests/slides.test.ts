import { describe, expect, it } from 'vitest'
import type { HeroSlide } from '../shared/types/site'
import { visibleSlides } from '../shared/utils/slides'

const slide = (id: string, showFrom?: string, showUntil?: string): HeroSlide => ({
  id,
  heading: id,
  image: { src: '/x.svg', alt: '' },
  showFrom,
  showUntil,
})

describe('visibleSlides', () => {
  const always = slide('always')
  const blackFriday = slide('bf', '2026-11-27T00:00:00+03:00', '2026-11-30T00:00:00+03:00')
  const at = (iso: string) => Date.parse(iso)

  it('always shows undated slides', () => {
    expect(visibleSlides([always], at('2030-01-01T00:00:00Z'))).toEqual([always])
  })

  it('shows a dated slide only inside its window (end exclusive)', () => {
    expect(visibleSlides([always, blackFriday], at('2026-11-26T23:59:59+03:00')).map((s) => s.id)).toEqual(['always'])
    expect(visibleSlides([always, blackFriday], at('2026-11-28T12:00:00+03:00')).map((s) => s.id)).toEqual([
      'always',
      'bf',
    ])
    expect(visibleSlides([always, blackFriday], at('2026-11-30T00:00:00+03:00')).map((s) => s.id)).toEqual(['always'])
  })

  it('hides slides with invalid dates', () => {
    expect(visibleSlides([slide('bad', 'not a date')], Date.now())).toEqual([])
  })
})
