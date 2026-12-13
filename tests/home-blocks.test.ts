// Phone links, and the page data for the logo strip: every logo points at a file that exists.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Block, LogosBlock, Page } from '../shared/types/site'
import { directionsUrl, phoneNumbers, telUrl } from '../shared/utils/phone'

const ROOT = path.resolve(__dirname, '..')
const pages = readdirSync(path.join(ROOT, 'server/data/pages'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(path.join(ROOT, 'server/data/pages', f), 'utf8')) as Page)
const blocksOf = <T extends Block['type']>(type: T) =>
  pages.flatMap((p) => p.blocks.filter((b): b is Extract<Block, { type: T }> => b.type === type))

describe('phone links', () => {
  it('dials the number without spaces or brackets', () => {
    expect(telUrl('+254 723 602 705')).toBe('tel:+254723602705')
    expect(telUrl('+44 (0)20 7946-0000')).toBe('tel:+4402079460000')
  })

  it('links the address to a map search', () => {
    expect(directionsUrl(' Room G15, Nkrumah Road, Mombasa ')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Room%20G15%2C%20Nkrumah%20Road%2C%20Mombasa',
    )
  })

  it('lists one or two numbers, without blanks or repeats', () => {
    expect(phoneNumbers({ phone: '+254 723 602 705' })).toEqual(['+254 723 602 705'])
    expect(phoneNumbers({ phone: '+254 723 602 705', phone2: ' +254 704 225 285 ' })).toEqual([
      '+254 723 602 705',
      '+254 704 225 285',
    ])
    expect(phoneNumbers({ phone: '+254 723 602 705', phone2: '+254 723 602 705' })).toHaveLength(1)
    expect(phoneNumbers({ phone: '', phone2: '' })).toEqual([])
  })
})

describe('logo strip data', () => {
  const logos = blocksOf('logos') as LogosBlock[]

  it('is used on at least one page', () => {
    expect(logos.length).toBeGreaterThan(0)
  })

  it('gives every entry a name, and points every logo at a file in public/ with its size', () => {
    for (const item of logos.flatMap((b) => b.items)) {
      expect(item.name.trim()).not.toBe('')
      // No picture: the name is shown in bold instead.
      if (!item.image) continue
      expect(existsSync(path.join(ROOT, 'public', item.image.src)), item.image.src).toBe(true)
      expect(item.image.width).toBeGreaterThan(0)
      expect(item.image.height).toBeGreaterThan(0)
    }
  })

  it('gives every line in a services tabs block a group that exists', () => {
    const services = JSON.parse(readFileSync(path.join(ROOT, 'server/data/services.json'), 'utf8')) as {
      category?: string
    }[]
    const groups = new Set(services.map((s) => s.category))
    for (const block of blocksOf('services'))
      for (const line of block.groupLines ?? []) expect(groups.has(line.group), line.group).toBe(true)
  })
})
