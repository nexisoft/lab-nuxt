// shared/utils/theme.ts
// Turns design tokens into CSS variables. Pure functions: no Nuxt, no DOM, unit-tested.
import type { ColorTokens, DeepPartial, RadiusScale, SpacingScale, ThemeTokens } from '../types/site'

/** Fonts editors may pick. Loaded from Bunny Fonts (free, no tracking). */
export const APPROVED_FONTS: Record<string, { fallback: 'sans' | 'serif'; weights: string }> = {
  Inter: { fallback: 'sans', weights: '400,500,600,700,800' },
  'DM Sans': { fallback: 'sans', weights: '400,500,700' },
  Poppins: { fallback: 'sans', weights: '400,500,600,700' },
  Nunito: { fallback: 'sans', weights: '400,600,700,800' },
  'Space Grotesk': { fallback: 'sans', weights: '400,500,600,700' },
  Outfit: { fallback: 'sans', weights: '400,500,600,700' },
  'Playfair Display': { fallback: 'serif', weights: '500,600,700,500i' },
  Merriweather: { fallback: 'serif', weights: '400,700,400i' },
  Lora: { fallback: 'serif', weights: '400,500,600,700,400i' },
  Fraunces: { fallback: 'serif', weights: '400,500,600,700,400i,500i' },
}

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'
const SERIF = 'ui-serif, Georgia, Cambria, serif'

export function fontStack(name: string): string {
  const font = APPROVED_FONTS[name]
  if (!font) return SANS
  return `"${name}", ${font.fallback === 'serif' ? SERIF : SANS}`
}

/** One Bunny Fonts stylesheet URL for the heading + body fonts, or null for system fonts. */
export function fontStylesheetUrl(fonts: ThemeTokens['fonts']): string | null {
  const families = [...new Set([fonts.heading, fonts.body])]
    .filter((name) => APPROVED_FONTS[name])
    .map((name) => `${name.toLowerCase().replace(/\s+/g, '-')}:${APPROVED_FONTS[name]!.weights}`)
  return families.length ? `https://fonts.bunny.net/css?family=${families.join('|')}&display=swap` : null
}

const RADIUS: Record<RadiusScale, { card: string; btn: string }> = {
  none: { card: '0px', btn: '0px' },
  sm: { card: '0.375rem', btn: '0.25rem' },
  md: { card: '0.875rem', btn: '0.625rem' },
  lg: { card: '1.5rem', btn: '0.875rem' },
  full: { card: '1.75rem', btn: '9999px' },
}

const SECTION_Y: Record<SpacingScale, string> = {
  compact: '3.5rem',
  normal: '5.5rem',
  airy: '7.5rem',
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

function colorVars(colors: ColorTokens): string {
  return Object.entries(colors)
    .map(([key, value]) => `--ds-${kebab(key)}:${value};`)
    .join('')
}

/** The CSS printed into <head> on every server render. */
export function themeToCss(theme: ThemeTokens): string {
  const radius = RADIUS[theme.radius] ?? RADIUS.md
  const btnRadius = theme.buttonStyle === 'pill' ? '9999px' : radius.btn
  return (
    `:root{${colorVars(theme.colors.light)}` +
    `--ds-font-heading:${fontStack(theme.fonts.heading)};` +
    `--ds-font-body:${fontStack(theme.fonts.body)};` +
    `--ds-radius:${radius.card};--ds-radius-btn:${btnRadius};` +
    `--ds-section-y:${SECTION_Y[theme.spacing] ?? SECTION_Y.normal};` +
    `color-scheme:light}` +
    `.dark{${colorVars(theme.colors.dark)}color-scheme:dark}`
  )
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Deep-merge partial overrides onto a base object without mutating either. */
export function deepMerge<T>(base: T, ...overrides: (DeepPartial<T> | undefined)[]): T {
  let out: unknown = structuredClone(base)
  for (const override of overrides) {
    if (!override) continue
    out = mergeInto(out, override)
  }
  return out as T
}

function mergeInto(target: unknown, source: unknown): unknown {
  if (!isObject(target) || !isObject(source)) return source === undefined ? target : source
  const result: Record<string, unknown> = { ...target }
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined) continue
    result[key] = isObject(value) && isObject(result[key]) ? mergeInto(result[key], value) : value
  }
  return result
}

// ---------- Accessibility: WCAG contrast ----------

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h
  const n = Number.parseInt(full.slice(0, 6), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

/** WCAG 2.x contrast ratio between two hex colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Pairs that must stay readable. Used by the CMS validation hook in M4. */
export function contrastProblems(colors: ColorTokens, min = 4.5): string[] {
  const pairs: [keyof ColorTokens, keyof ColorTokens][] = [
    ['fg', 'bg'],
    ['fg', 'surface'],
    ['primaryFg', 'primary'],
  ]
  return pairs
    .map(([fg, bg]) => ({ fg, bg, ratio: contrastRatio(colors[fg], colors[bg]) }))
    .filter((p) => p.ratio < min)
    .map((p) => `${p.fg} on ${p.bg} is ${p.ratio.toFixed(2)}:1 (needs ${min}:1)`)
}
