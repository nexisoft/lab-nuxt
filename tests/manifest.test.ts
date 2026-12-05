import { describe, expect, it } from 'vitest'
import type { ResolvedSite, SiteSettings } from '../shared/types/site'
import { shortName, webManifest } from '../shared/utils/manifest'
import corporate from '../server/data/presets/corporate.json'
import siteJson from '../server/data/site.json'

const site = (brand: Partial<SiteSettings['brand']>, favicon?: string) =>
  ({
    settings: {
      ...siteJson,
      brand: { name: 'Acme Digital', tagline: '', description: 'We build websites.', ...brand },
    },
    theme: corporate.theme,
    logo: { showName: true, ...(favicon ? { favicon: { src: favicon, alt: '' } } : {}) },
  }) as unknown as Pick<ResolvedSite, 'settings' | 'theme' | 'logo'>

describe('web app manifest', () => {
  it('uses the brand name, description and preset colours', () => {
    const m = webManifest(site({}))
    expect(m).toMatchObject({
      name: 'Acme Digital',
      short_name: 'Acme Digital',
      description: 'We build websites.',
      start_url: '/',
      display: 'minimal-ui',
      theme_color: corporate.theme.colors.light.primary,
      background_color: corporate.theme.colors.light.bg,
    })
  })
  it('keeps the home-screen label short', () => {
    expect(shortName('Nexify Solutions')).toBe('Nexify')
    expect(shortName('Acme')).toBe('Acme')
  })
  it('lists the app icon and the maskable icon', () => {
    const m = webManifest(
      site({ appIcon: { src: '/brand/icon-512.png', alt: '' }, appIconMaskable: { src: '/brand/mask.png', alt: '' } }),
    )
    expect(m.icons).toEqual([
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ])
  })
  it('falls back to an SVG favicon, which scales to any size', () => {
    expect(webManifest(site({}, '/brand/favicon.svg')).icons).toEqual([
      { src: '/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ])
    expect(webManifest(site({}, '/favicon.ico')).icons).toEqual([])
  })
})
