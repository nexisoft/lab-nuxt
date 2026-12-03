// cms/src/lib/themeCheck.ts
// Turns contrast problems into field errors the admin shows next to the colour that caused them.
// No Payload runtime imports, so it is unit-tested from the repo root (tests/theme-check.test.ts).
import type { ValidationFieldError } from 'payload'
import { COLOR_ROLES } from '../fields/theme'
import { type ColorKey, contrastRatio, findContrastProblems, MIN_CONTRAST, mergeColors } from './contrast'

type Colors = Partial<Record<ColorKey, string | null>> | null | undefined
export type Theme = { colors?: { light?: Colors; dark?: Colors } | null } | null | undefined

const MODES = ['light', 'dark'] as const
const label = (key: string) => COLOR_ROLES.find(([k]) => k === key)?.[1] ?? key

export interface ContrastCheckOptions {
  /** Report problems even if this document set neither colour (presets are complete looks). */
  reportAll?: boolean
  /** The theme before this save: errors point at the colour that changed, not its partner. */
  previous?: Theme
}

/** Contrast errors for `own` (the theme being saved) on top of `below` (what it sits on). */
export function contrastErrors(
  below: Theme[],
  own: Theme,
  path: string,
  { reportAll = false, previous }: ContrastCheckOptions = {},
): ValidationFieldError[] {
  const errors: ValidationFieldError[] = []
  for (const mode of MODES) {
    const mine = mergeColors(own?.colors?.[mode])
    const before = mergeColors(previous?.colors?.[mode])
    const changed = (k: ColorKey) => Boolean(mine[k]) && mine[k] !== before[k]
    const merged = mergeColors(...below.map((t) => t?.colors?.[mode]), own?.colors?.[mode])
    for (const p of findContrastProblems(merged)) {
      const field = [p.fg, p.bg].find(changed) ?? (mine[p.fg] ? p.fg : mine[p.bg] ? p.bg : reportAll ? p.fg : null)
      if (!field) continue
      errors.push({
        path: `${path}.colors.${mode}.${field}`,
        message:
          `${mode === 'light' ? 'Light' : 'Dark'} mode: "${label(p.fg)}" on "${label(p.bg)}" is only ` +
          `${p.ratio.toFixed(1)}:1. Text needs at least ${MIN_CONTRAST}:1 to be readable. Try a darker or lighter colour.`,
      })
    }
  }
  return errors
}

type Banner = { background?: string | null; textColor?: string | null } | null | undefined

/** Campaign banner colours: a text colour needs a background, and the pair must be readable. */
export function bannerErrors(banner: Banner, path: string): ValidationFieldError[] {
  const bg = banner?.background || ''
  const fg = banner?.textColor || ''
  if (fg && !bg) {
    return [{ path: `${path}.background`, message: 'Pick a background colour too, or clear the text colour.' }]
  }
  if (!fg || !bg) return [] // nothing set, or a background alone (text then turns black or white by itself)
  const ratio = contrastRatio(fg, bg)
  if (ratio >= MIN_CONTRAST) return []
  return [
    {
      path: `${path}.textColor`,
      message:
        `This text colour on this background is only ${ratio.toFixed(1)}:1. Text needs at least ` +
        `${MIN_CONTRAST}:1 to be readable. Try a darker or lighter colour, or clear it to pick one automatically.`,
    },
  ]
}
