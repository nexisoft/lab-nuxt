import { describe, expect, it } from 'vitest'
import type { NavItem } from '../shared/types/site'
import { dropdownLayout, isActivePath, shiftIntoView } from '../shared/utils/nav'

const link = (label: string) => ({ label, to: `/${label.toLowerCase()}` })

describe('dropdownLayout', () => {
  it('has no dropdown without entries', () => {
    expect(dropdownLayout(link('Work'))).toBeNull()
    expect(dropdownLayout({ ...link('Work'), children: [] })).toBeNull()
  })
  it('is a plain list for plain links', () => {
    expect(dropdownLayout({ ...link('Services'), children: [link('Web'), link('SEO')] })).toBe('list')
  })
  it('is a described list when an entry has a description', () => {
    const item: NavItem = { ...link('Products'), children: [{ ...link('NexiHR'), description: 'HR and payroll' }] }
    expect(dropdownLayout(item)).toBe('described')
    expect(dropdownLayout({ ...item, children: [{ ...link('NexiHR'), description: '  ' }] })).toBe('list')
  })
  it('is columns when an entry has links of its own', () => {
    const item: NavItem = {
      ...link('Services'),
      children: [{ ...link('Software'), description: 'Systems', links: [link('Websites')] }, link('Audit')],
    }
    expect(dropdownLayout(item)).toBe('columns')
  })
})

describe('shiftIntoView', () => {
  it('leaves a dropdown that fits where it is', () => {
    expect(shiftIntoView(100, 500, 1440)).toBe(0)
  })
  it('moves it right when it starts off the left edge', () => {
    expect(shiftIntoView(-40, 860, 1024)).toBe(56)
  })
  it('moves it left when it runs off the right edge', () => {
    expect(shiftIntoView(700, 1100, 1024)).toBe(-92)
  })
  it('pins one wider than the window to the left margin', () => {
    expect(shiftIntoView(50, 1050, 1000)).toBe(-34)
  })
})

describe('isActivePath', () => {
  it('matches home only on the home page', () => {
    expect(isActivePath('/', '/')).toBe(true)
    expect(isActivePath('/about', '/')).toBe(false)
  })
  it('matches a section and its sub-pages, ignoring #anchors', () => {
    expect(isActivePath('/services/web', '/services')).toBe(true)
    expect(isActivePath('/services', '/services#packages')).toBe(true)
    expect(isActivePath('/about', '/services')).toBe(false)
  })
  it('never matches an anchor-only link', () => {
    expect(isActivePath('/about', '#top')).toBe(false)
  })
})
