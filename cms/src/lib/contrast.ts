// cms/src/lib/contrast.ts
// WCAG contrast check for theme colours, used to refuse unreadable presets, overrides and campaigns.
// Same maths as shared/utils/theme.ts on the site (the CMS image is built without the site code);
// tests/contrast-parity.test.ts in the repo root checks the two give the same answers.

export const COLOR_KEYS = [
  'primary',
  'primaryFg',
  'secondary',
  'accent',
  'bg',
  'surface',
  'fg',
  'muted',
  'border',
] as const
export type ColorKey = (typeof COLOR_KEYS)[number]
export type ColorSet = Record<ColorKey, string>
type MaybeColors = Partial<Record<ColorKey, string | null>> | null | undefined

/** Pairs that must stay readable (text colour, background colour). */
export const READABLE_PAIRS: [ColorKey, ColorKey][] = [
  ['fg', 'bg'],
  ['fg', 'surface'],
  ['primaryFg', 'primary'],
]
export const MIN_CONTRAST = 4.5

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

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Later layers win; empty fields (null or '') keep the colour underneath. */
export function mergeColors(...layers: MaybeColors[]): Partial<ColorSet> {
  const out: Partial<ColorSet> = {}
  for (const layer of layers) {
    for (const key of COLOR_KEYS) {
      const v = layer?.[key]
      if (typeof v === 'string' && v) out[key] = v
    }
  }
  return out
}

export interface ContrastProblem {
  fg: ColorKey
  bg: ColorKey
  ratio: number
}

export function findContrastProblems(colors: Partial<ColorSet>, min = MIN_CONTRAST): ContrastProblem[] {
  return READABLE_PAIRS.flatMap(([fg, bg]) => {
    const a = colors[fg]
    const b = colors[bg]
    if (!a || !b) return []
    const ratio = contrastRatio(a, b)
    return ratio < min ? [{ fg, bg, ratio }] : []
  })
}
