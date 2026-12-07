// shared/utils/mark.ts
// The brand mark (Site settings → Brand → Mark) is drawn inline, so only plain path data gets
// through: numbers, path commands, spaces and commas. The CMS checks the same rule on save
// (cms/src/fields/mark.ts). Pure (unit-tested).
import type { BrandMark } from '../types/site'

const VIEWBOX = /^-?\d+(\.\d+)?([\s,]+-?\d+(\.\d+)?){3}$/
const PATH = /^[MmLlHhVvCcSsQqTtAaZz\d\s,.+\-eE]+$/

/** The mark with only valid paths (up to 6), or undefined when nothing drawable is left. */
export function cleanMark(mark?: Partial<BrandMark> | null): BrandMark | undefined {
  const viewBox = mark?.viewBox?.trim() ?? ''
  if (!VIEWBOX.test(viewBox)) return undefined
  const paths = (mark?.paths ?? [])
    .map((p) => ({ d: p.d?.trim().replace(/\s+/g, ' ') ?? '', tone: p.tone === 'accent' ? 'accent' : 'primary' }))
    .filter((p) => p.d.length > 0 && p.d.length <= 20000 && PATH.test(p.d))
    .slice(0, 6) as BrandMark['paths']
  return paths.length ? { viewBox, paths } : undefined
}
