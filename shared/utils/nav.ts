// shared/utils/nav.ts
// Menu helpers shared by the desktop dropdowns and the phone menu. Pure (unit-tested).
import type { NavItem } from '../types/site'

export type DropdownLayout = 'columns' | 'described' | 'list'

/**
 * How a dropdown is laid out, picked from its entries so editors never choose: columns when an entry
 * has links of its own (Services → groups), a described list when an entry has a description
 * (Products), otherwise a plain list. Null when there is no dropdown.
 */
export function dropdownLayout(item: NavItem): DropdownLayout | null {
  const entries = item.children ?? []
  if (!entries.length) return null
  if (entries.some((e) => e.links?.length)) return 'columns'
  if (entries.some((e) => e.description?.trim())) return 'described'
  return 'list'
}

/**
 * How far to move a dropdown sideways (px) so it stays `margin` px inside the window.
 * A dropdown wider than the window is pinned to the left margin.
 */
export function shiftIntoView(left: number, right: number, viewport: number, margin = 16): number {
  if (right - left > viewport - 2 * margin || left < margin) return margin - left
  if (right > viewport - margin) return viewport - margin - right
  return 0
}

/** True for the menu item of the current page ("/services" is active on /services/web). */
export function isActivePath(path: string, to: string): boolean {
  if (to === '/') return path === '/'
  const base = to.split('#')[0]!
  return base !== '' && path.startsWith(base)
}
