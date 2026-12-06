import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { renderShareImage, shareCardTree } from '../server/utils/shareImage'
import {
  shareCard,
  shareCardVersion,
  shareEyebrow,
  shareImagePath,
  shareTitleSize,
  type ShareCard,
} from '../shared/utils/shareCard'
import { shareFontFiles, shareFontWeights } from '../shared/utils/theme'
import type { ThemeTokens } from '../shared/types/site'

const require = createRequire(import.meta.url)
// The same files modules/fonts.ts copies for the server, read straight from the packages.
const loadFont = async (file: string) => {
  const id = file.replace(/-latin(-ext)?-\d+-normal\.woff$/, '')
  return readFile(join(dirname(require.resolve(`@fontsource/${id}/package.json`)), 'files', file))
}

const colors = {
  primary: '#1d4ed8',
  primaryFg: '#ffffff',
  secondary: '#0f172a',
  accent: '#f59e0b',
  bg: '#ffffff',
  surface: '#f8fafc',
  fg: '#0f172a',
  muted: '#64748b',
  border: '#e2e8f0',
}
const theme: ThemeTokens = {
  colors: { light: colors, dark: { ...colors, bg: '#020617', fg: '#f8fafc' } },
  fonts: { heading: 'Fraunces', body: 'Inter' },
  radius: 'md',
  spacing: 'normal',
  buttonStyle: 'solid',
  motion: 'subtle',
}
const card = (over: Partial<Parameters<typeof shareCard>[0]> = {}): ShareCard =>
  shareCard({
    brand: 'Acme Studio',
    siteUrl: 'https://www.acme.example',
    theme,
    title: 'Deploying a Nuxt site with Docker',
    eyebrow: 'Engineering',
    ...over,
  })

/** Width and height from a PNG's header (IHDR). */
const pngSize = (png: Buffer) => ({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) })

describe('share card', () => {
  it('says what each kind is about', () => {
    expect(shareEyebrow('blog', { category: { name: 'Engineering' } })).toBe('Engineering')
    expect(shareEyebrow('blog', {})).toBe('Blog')
    expect(shareEyebrow('work', { client: 'Bandari Yard', industry: 'Logistics' })).toBe('Bandari Yard · Logistics')
    expect(shareEyebrow('services', { category: 'Accounting & Tax' })).toBe('Accounting & Tax')
    expect(shareEyebrow('services', {})).toBe('Services')
  })

  it('uses the light colours, the fonts and the bare domain', () => {
    const c = card()
    expect(c.domain).toBe('acme.example')
    expect(c.colors).toEqual({ bg: '#ffffff', fg: '#0f172a', muted: '#64748b', primary: '#1d4ed8' })
    expect(c.fonts).toEqual({ heading: 'Fraunces', body: 'Inter' })
  })

  it('gets a new address when anything drawn changes, and only then', () => {
    const v = shareCardVersion(card())
    expect(shareCardVersion(card())).toBe(v)
    expect(shareCardVersion(card({ title: 'Another title' }))).not.toBe(v)
    expect(shareCardVersion(card({ brand: 'Acme' }))).not.toBe(v)
    const recoloured = { ...theme, colors: { ...theme.colors, light: { ...colors, primary: '#be123c' } } }
    expect(shareCardVersion(card({ theme: recoloured }))).not.toBe(v)
    // Dark colours and the border are not drawn, so they don't change it.
    const darker = { ...theme, colors: { ...theme.colors, dark: { ...colors, bg: '#000000' } } }
    expect(shareCardVersion(card({ theme: darker }))).toBe(v)
    expect(shareImagePath('blog', 'deploying-nuxt', card())).toBe(`/og/blog/deploying-nuxt.png?v=${v}`)
  })

  it('sets shorter titles larger', () => {
    expect(shareTitleSize('Tax deadlines')).toBe(76)
    expect(shareTitleSize('x'.repeat(60))).toBe(64)
    expect(shareTitleSize('x'.repeat(100))).toBe(52)
  })

  it('picks a heading weight near 600 and a text weight near 400 the font has', () => {
    expect(shareFontWeights('Inter')).toEqual({ heading: 600, body: 400 })
    expect(shareFontWeights('Playfair Display')).toEqual({ heading: 600, body: 500 })
    expect(shareFontWeights('Merriweather')).toEqual({ heading: 700, body: 400 })
    expect(shareFontWeights('DM Sans')).toEqual({ heading: 700, body: 400 })
    expect(shareFontFiles('DM Sans', 700)).toEqual([
      'dm-sans-latin-700-normal.woff',
      'dm-sans-latin-ext-700-normal.woff',
    ])
  })
})

describe('share image', () => {
  it('lays out brand, eyebrow, title and domain', () => {
    const texts: string[] = []
    const walk = (n: unknown) => {
      if (typeof n === 'string') texts.push(n)
      else if (Array.isArray(n)) n.forEach(walk)
      else if (n && typeof n === 'object') walk((n as { props: { children?: unknown } }).props.children)
    }
    walk(shareCardTree(card()))
    expect(texts).toEqual(['Acme Studio', 'Engineering', 'Deploying a Nuxt site with Docker', 'acme.example'])
  })

  it('draws a 1200×630 PNG with the theme fonts', async () => {
    const png = await renderShareImage(card(), loadFont)
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 })
  }, 15000)

  it('falls back to Inter for a font that is not approved', async () => {
    const odd = { ...theme, fonts: { heading: 'Comic Sans MS', body: 'Comic Sans MS' } }
    const png = await renderShareImage(card({ theme: odd, title: 'Şükrü Öztürk joins the team' }), loadFont)
    expect(pngSize(png)).toEqual({ width: 1200, height: 630 })
  }, 15000)
})
