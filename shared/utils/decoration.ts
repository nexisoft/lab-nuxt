// shared/utils/decoration.ts
// Turns the editor's campaign choices (few/normal/lots, slow/fast ...) into the numbers the
// decorations and the announcement bar use. Colours are re-checked here, so only hex values
// ever reach an inline style, whatever the content source sends.
import type { Announcement, DecorationOptions } from '#shared/types/site'
import { contrastRatio } from './theme'

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
export const isHex = (v: unknown): v is string => typeof v === 'string' && HEX.test(v)

export const MAX_DECORATION_COLORS = 5

const AMOUNT = { few: 0.5, normal: 1, lots: 1.75 } as const
const SPEED = { slow: 1.6, normal: 1, fast: 0.6 } as const
const SNOW_SIZE = { sm: 3, md: 4, lg: 6 } as const
const RIBBON = { thin: 6, normal: 10, thick: 16 } as const

/** Theme colours used when the editor picks none. */
const CONFETTI_DEFAULT = ['var(--ds-primary)', 'var(--ds-accent)', 'var(--ds-secondary)']
const SNOW_DEFAULT = ['color-mix(in oklab, var(--ds-muted) 35%, var(--ds-bg))']

function colors(options: DecorationOptions, fallback: string[]): string[] {
  const picked = (options.colors ?? []).filter(isHex).slice(0, MAX_DECORATION_COLORS)
  return picked.length ? picked : fallback
}

const amount = (o: DecorationOptions) => AMOUNT[o.amount ?? 'normal'] ?? 1
const speed = (o: DecorationOptions) => SPEED[o.speed ?? 'normal'] ?? 1

export interface ConfettiSettings {
  colors: string[]
  count: number
  /** Seconds for one piece to fall. */
  duration: number
  loop: boolean
}

export function confettiSettings(options: DecorationOptions = {}): ConfettiSettings {
  return {
    colors: colors(options, CONFETTI_DEFAULT),
    count: Math.round(36 * amount(options)),
    duration: Math.round(3.2 * speed(options) * 10) / 10,
    loop: Boolean(options.loop),
  }
}

export interface SnowSettings {
  colors: string[]
  count: number
  /** Multiplier on each flake's fall time (higher = slower). */
  slowness: number
  /** Smallest flake in pixels; flakes vary up to 3 steps larger. */
  size: number
}

export function snowSettings(options: DecorationOptions = {}): SnowSettings {
  return {
    colors: colors(options, SNOW_DEFAULT),
    count: Math.round(28 * amount(options)),
    slowness: speed(options),
    size: SNOW_SIZE[options.size ?? 'md'] ?? 4,
  }
}

/** Flag ribbon height in pixels. */
export const ribbonHeight = (options: DecorationOptions = {}) => RIBBON[options.thickness ?? 'normal'] ?? 10

/** Black or white, whichever is easier to read on `background`. */
export function readableTextOn(background: string): '#000000' | '#ffffff' {
  return contrastRatio('#000000', background) >= contrastRatio('#ffffff', background) ? '#000000' : '#ffffff'
}

/**
 * Inline colours for the announcement bar, or null to keep the brand colour.
 * A background alone gets black or white text automatically.
 */
export function announcementColors(a: Pick<Announcement, 'background' | 'textColor'>) {
  if (!isHex(a.background)) return null
  return { background: a.background, color: isHex(a.textColor) ? a.textColor : readableTextOn(a.background) }
}
