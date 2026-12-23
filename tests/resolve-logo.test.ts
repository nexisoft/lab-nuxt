import { describe, expect, it } from 'vitest'
import corporate from '../server/data/presets/corporate.json'
import siteJson from '../server/data/site.json'
import { resolveSite } from '../server/utils/resolveSite'
import type { Campaign, LogoAccessory, Preset, SiteSettings } from '../shared/types/site'

const img = (name: string) => ({ src: `/media/${name}.png`, alt: name })
const hat: LogoAccessory = { kind: 'santa-hat', corner: 'top-left', size: 'md', tilt: -20, offsetX: 0, offsetY: 0 }
const pin: LogoAccessory = { ...hat, kind: 'flag-pin', corner: 'bottom-right' }

// The content file is only a base: the fields under test are set here, so client sites can change it freely.
const settings = {
  ...siteJson,
  brand: { ...siteJson.brand, logo: img('logo'), logoOnDark: img('logo-dark'), favicon: img('icon'), showName: true },
} as SiteSettings
const noLogo = { ...siteJson, brand: { name: 'Acme', tagline: '', description: '' } } as SiteSettings

const campaign = (over: Partial<Campaign>): Campaign => ({
  id: 'c',
  name: 'C',
  status: 'published',
  startsAt: '2026-12-20T00:00:00+03:00',
  endsAt: '2026-12-27T00:00:00+03:00',
  priority: 10,
  ...over,
})

const resolve = (campaigns: Campaign[], s: SiteSettings = settings) =>
  resolveSite({
    settings: s,
    presets: { corporate: corporate as Preset },
    campaigns,
    now: Date.parse('2026-12-24T12:00:00+03:00'),
  }).logo

describe('resolved logo', () => {
  it('uses the site logo, favicon and name setting when no campaign is live', () => {
    expect(resolve([])).toEqual({
      image: img('logo'),
      imageOnDark: img('logo-dark'),
      favicon: img('icon'),
      showName: true,
      accessory: undefined,
    })
  })

  it('a campaign accessory sits on the normal logo', () => {
    const logo = resolve([campaign({ accessory: hat })])
    expect(logo.accessory).toEqual(hat)
    expect(logo.image).toEqual(img('logo'))
  })

  it('a seasonal logo replaces both versions of the normal one', () => {
    const logo = resolve([campaign({ logo: img('xmas'), favicon: img('xmas-icon') })])
    expect(logo.image).toEqual(img('xmas'))
    expect(logo.imageOnDark).toBeUndefined()
    expect(logo.favicon).toEqual(img('xmas-icon'))
  })

  it('the highest-priority live campaign wins', () => {
    const logo = resolve([
      campaign({ id: 'a', priority: 10, accessory: hat }),
      campaign({ id: 'b', priority: 20, accessory: pin }),
    ])
    expect(logo.accessory?.kind).toBe('flag-pin')
  })

  it('without an uploaded logo there is no image (the letter mark is used)', () => {
    expect(resolve([], noLogo).image).toBeUndefined()
  })
})

describe('string lights', () => {
  const lights = (campaigns: Campaign[]) =>
    resolveSite({
      settings,
      presets: { corporate: corporate as Preset },
      campaigns,
      now: Date.parse('2026-12-24T12:00:00+03:00'),
    }).lights

  it('are on when any live campaign asks for them', () => {
    expect(lights([campaign({ lights: true }), campaign({ id: 'b', priority: 20 })])).toBe(true)
  })

  it('are off with no live campaign, or one that has not started', () => {
    expect(lights([])).toBe(false)
    expect(lights([campaign({ lights: true, startsAt: '2026-12-25T00:00:00+03:00' })])).toBe(false)
  })
})
