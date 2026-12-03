import { describe, expect, it } from 'vitest'
import {
  announcementColors,
  confettiSettings,
  readableTextOn,
  ribbonHeight,
  snowSettings,
} from '../shared/utils/decoration'
import { contrastRatio } from '../shared/utils/theme'

describe('decoration settings', () => {
  it('keeps the old look when the campaign sets nothing', () => {
    expect(confettiSettings()).toEqual({
      colors: ['var(--ds-primary)', 'var(--ds-accent)', 'var(--ds-secondary)'],
      count: 36,
      duration: 3.2,
      loop: false,
    })
    expect(snowSettings()).toMatchObject({ count: 28, slowness: 1, size: 4 })
    expect(ribbonHeight()).toBe(10)
  })

  it('uses the editor colours, amount, speed and loop', () => {
    const c = confettiSettings({ colors: ['#d4af37', '#c0c0c0'], amount: 'lots', speed: 'fast', loop: true })
    expect(c.colors).toEqual(['#d4af37', '#c0c0c0'])
    expect(c.count).toBeGreaterThan(36)
    expect(c.duration).toBeLessThan(3.2)
    expect(c.loop).toBe(true)

    const s = snowSettings({ amount: 'few', speed: 'slow', size: 'lg' })
    expect(s.count).toBeLessThan(28)
    expect(s.slowness).toBeGreaterThan(1)
    expect(s.size).toBe(6)
    expect(ribbonHeight({ thickness: 'thick' })).toBeGreaterThan(10)
  })

  it('only lets hex colours through to inline styles, at most 5', () => {
    const c = confettiSettings({
      colors: ['#fff', 'red; background:url(x)', '#000000', '#111', '#222', '#333', '#444'],
    })
    expect(c.colors).toEqual(['#fff', '#000000', '#111', '#222', '#333'])
    // Nothing valid left: back to the theme colours.
    expect(snowSettings({ colors: ['javascript:alert(1)'] }).colors).toHaveLength(1)
    expect(snowSettings({ colors: ['javascript:alert(1)'] }).colors[0]).toContain('var(--ds-')
  })
})

describe('announcement colours', () => {
  it('keeps the brand colour when no background is set', () => {
    expect(announcementColors({})).toBeNull()
    expect(announcementColors({ textColor: '#ffffff' })).toBeNull()
  })

  it('picks readable black or white text for a background on its own', () => {
    for (const bg of ['#111827', '#fde047', '#b91c1c', '#e0f2fe']) {
      const colors = announcementColors({ background: bg })!
      expect(colors.background).toBe(bg)
      expect(contrastRatio(colors.color, bg)).toBeGreaterThanOrEqual(4.5)
    }
    expect(readableTextOn('#111827')).toBe('#ffffff')
    expect(readableTextOn('#fde047')).toBe('#000000')
  })

  it('uses the editor text colour when both are set', () => {
    expect(announcementColors({ background: '#14532d', textColor: '#fef08a' })).toEqual({
      background: '#14532d',
      color: '#fef08a',
    })
  })
})
