import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import community from '../server/data/presets/community.json'
import corporate from '../server/data/presets/corporate.json'
import creative from '../server/data/presets/creative.json'
import hospitality from '../server/data/presets/hospitality.json'
import nexify from '../server/data/presets/nexify.json'
import campaigns from '../server/data/campaigns.json'
import type { Campaign, Preset } from '../shared/types/site'
import {
  contrastProblems,
  contrastRatio,
  deepMerge,
  fontFaces,
  fontId,
  fontStylesheets,
  themeToCss,
  APPROVED_FONTS,
} from '../shared/utils/theme'

const presets = [corporate, creative, hospitality, community, nexify] as Preset[]

describe('contrastRatio', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
    expect(contrastRatio('#fff', '#000')).toBeCloseTo(21, 0)
  })
})

describe.each(presets)('preset $id', (preset) => {
  it('passes WCAG AA contrast in light and dark mode', () => {
    expect(contrastProblems(preset.theme.colors.light, 4.5, preset.theme.typography)).toEqual([])
    expect(contrastProblems(preset.theme.colors.dark, 4.5, preset.theme.typography)).toEqual([])
  })
  it('only uses approved fonts', () => {
    expect(APPROVED_FONTS[preset.theme.fonts.heading]).toBeDefined()
    expect(APPROVED_FONTS[preset.theme.fonts.body]).toBeDefined()
  })
})

describe('campaign overrides', () => {
  it.each((campaigns as Campaign[]).filter((c) => c.theme))('$id stays readable on every preset', (campaign) => {
    for (const preset of presets) {
      const theme = deepMerge(preset.theme, campaign.theme)
      expect(contrastProblems(theme.colors.light), `${campaign.id} on ${preset.id} (light)`).toEqual([])
      expect(contrastProblems(theme.colors.dark), `${campaign.id} on ${preset.id} (dark)`).toEqual([])
    }
  })
})

describe('deepMerge', () => {
  it('overrides only the given keys and does not mutate the base', () => {
    const base = { a: { b: 1, c: 2 }, d: 3 }
    const merged = deepMerge(base, { a: { b: 9 } })
    expect(merged).toEqual({ a: { b: 9, c: 2 }, d: 3 })
    expect(base.a.b).toBe(1)
  })
})

describe('themeToCss', () => {
  it('prints light and dark variables', () => {
    const css = themeToCss(corporate.theme as Preset['theme'])
    expect(css).toContain(':root{--ds-primary:#4f46e5;')
    expect(css).toContain('--ds-primary-fg:#ffffff;')
    expect(css).toContain('.dark{--ds-primary:#818cf8;')
  })
  it('uses a full radius for pill buttons', () => {
    expect(themeToCss(creative.theme as Preset['theme'])).toContain('--ds-radius-btn:9999px')
  })
})

describe('self-hosted fonts', () => {
  it('links one stylesheet per family, served by this site', () => {
    expect(fontStylesheets({ heading: 'Inter', body: 'Inter' })).toEqual(['/fonts/css/inter.css'])
    expect(fontStylesheets({ heading: 'Space Grotesk', body: 'Inter' })).toEqual([
      '/fonts/css/space-grotesk.css',
      '/fonts/css/inter.css',
    ])
  })
  it('adds the label font for editorial typography', () => {
    expect(fontStylesheets({ heading: 'Fraunces', body: 'Inter' }, 'editorial')).toEqual([
      '/fonts/css/fraunces.css',
      '/fonts/css/inter.css',
      '/fonts/css/jetbrains-mono.css',
    ])
    expect(fontStylesheets({ heading: 'Fraunces', body: 'Inter' }, 'standard')).toHaveLength(2)
  })
  it('checks the accent colour as text when labels use it (editorial)', () => {
    const colors = { ...presets[0]!.theme.colors.light, accent: '#1B8E26', bg: '#FAF9FC' }
    expect(contrastProblems(colors)).toEqual([])
    expect(contrastProblems(colors, 4.5, 'editorial')).toEqual(['accent on bg is 4.05:1 (needs 4.5:1)'])
    expect(contrastProblems({ ...colors, accent: '#157A20' }, 4.5, 'editorial')).toEqual([])
  })
  it('links nothing for fonts that are not approved', () => {
    expect(fontStylesheets({ heading: 'Comic Sans', body: 'Comic Sans' })).toEqual([])
  })
  it('includes italics for serif fonts, so emphasis is not a slanted copy of the upright', () => {
    const italic = fontFaces('Fraunces').filter((f) => f.style === 'italic')
    expect(italic.map((f) => f.file)).toContain('fraunces-latin-500-italic.woff2')
  })
  it('has every file it promises in the installed font packages', () => {
    const missing = Object.keys(APPROVED_FONTS).flatMap((name) =>
      fontFaces(name)
        .map((f) => `node_modules/@fontsource/${fontId(name)}/files/${f.file}`)
        .filter((path) => !existsSync(path)),
    )
    expect(missing).toEqual([])
  })
})
