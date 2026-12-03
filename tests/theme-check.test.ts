import { describe, expect, it } from 'vitest'
import { contrastRatio as cmsRatio } from '../cms/src/lib/contrast'
import { bannerErrors, contrastErrors } from '../cms/src/lib/themeCheck'
import { contrastRatio } from '../shared/utils/theme'

const preset = {
  colors: {
    light: { primary: '#4f46e5', primaryFg: '#ffffff', bg: '#ffffff', surface: '#f8fafc', fg: '#0f172a' },
    dark: { primary: '#818cf8', primaryFg: '#0b1020', bg: '#0b1020', surface: '#111827', fg: '#e5e7eb' },
  },
}

describe('CMS contrast check', () => {
  it('uses the same maths as the site', () => {
    for (const [a, b] of [
      ['#000000', '#ffffff'],
      ['#4f46e5', '#ffffff'],
      ['#fde047', '#fff'],
      ['#006600', '#bb0000'],
    ] as const) {
      expect(cmsRatio(a, b)).toBeCloseTo(contrastRatio(a, b), 10)
    }
  })

  it('accepts a readable campaign', () => {
    const christmas = { colors: { light: { primary: '#b91c1c', primaryFg: '#ffffff' } } }
    expect(contrastErrors([preset], christmas, 'theme')).toEqual([])
  })

  it('points at the colour the editor changed', () => {
    const yellow = { colors: { light: { primary: '#fde047' } } }
    const errors = contrastErrors([preset], yellow, 'theme')
    expect(errors).toHaveLength(1)
    expect(errors[0]!.path).toBe('theme.colors.light.primary')
    expect(errors[0]!.message).toMatch(/Light mode.*1\.\d:1.*4\.5:1/)
  })

  it('blames the colour that changed when both are set', () => {
    const before = { colors: { light: { primary: '#b91c1c', primaryFg: '#ffffff' } } }
    const after = { colors: { light: { primary: '#fde047', primaryFg: '#ffffff' } } }
    const errors = contrastErrors([preset], after, 'theme', { previous: before })
    expect(errors.map((e) => e.path)).toEqual(['theme.colors.light.primary'])
  })

  it('checks dark mode separately', () => {
    const errors = contrastErrors([preset], { colors: { dark: { fg: '#1f2937' } } }, 'theme')
    expect(errors.map((e) => e.path)).toEqual(['theme.colors.dark.fg', 'theme.colors.dark.fg'])
  })

  it('does not blame a campaign for a problem in the preset', () => {
    const badPreset = { colors: { light: { ...preset.colors.light, fg: '#eeeeee' } } }
    expect(contrastErrors([badPreset], { colors: { light: { accent: '#ff0000' } } }, 'theme')).toEqual([])
  })

  it('reports everything for a full preset', () => {
    const badPreset = { colors: { light: { ...preset.colors.light, fg: '#eeeeee' } } }
    expect(contrastErrors([], badPreset, 'theme', { reportAll: true }).length).toBe(2)
  })

  it('treats empty fields as "keep the colour underneath"', () => {
    expect(contrastErrors([preset], { colors: { light: { primary: '', primaryFg: null } } }, 'theme')).toEqual([])
  })
})

describe('campaign banner colours', () => {
  it('allows no colours, or a background on its own (text colour is then picked automatically)', () => {
    expect(bannerErrors(undefined, 'announcement')).toEqual([])
    expect(bannerErrors({ background: null, textColor: null }, 'announcement')).toEqual([])
    expect(bannerErrors({ background: '#111827' }, 'announcement')).toEqual([])
  })

  it('asks for a background when only a text colour is set', () => {
    expect(bannerErrors({ textColor: '#ffffff' }, 'announcement')).toEqual([
      expect.objectContaining({ path: 'announcement.background' }),
    ])
  })

  it('refuses an unreadable pair on the text colour field, and accepts a readable one', () => {
    const [error] = bannerErrors({ background: '#ffff00', textColor: '#ffffff' }, 'announcement')
    expect(error?.path).toBe('announcement.textColor')
    expect(error?.message).toMatch(/1\.\d:1/)
    expect(bannerErrors({ background: '#14532d', textColor: '#ffffff' }, 'announcement')).toEqual([])
  })
})
