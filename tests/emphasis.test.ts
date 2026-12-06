import { describe, expect, it } from 'vitest'
import { emphasisParts, withoutEmphasis } from '../shared/utils/emphasis'

describe('heading emphasis', () => {
  it('turns *starred words* into emphasis', () => {
    expect(emphasisParts('Software that runs your business. *Books that pass the audit.*')).toEqual([
      { text: 'Software that runs your business. ', em: false },
      { text: 'Books that pass the audit.', em: true },
    ])
    expect(emphasisParts('A *b* c *d*')).toEqual([
      { text: 'A ', em: false },
      { text: 'b', em: true },
      { text: ' c ', em: false },
      { text: 'd', em: true },
    ])
  })
  it('leaves text without pairs of stars alone', () => {
    expect(emphasisParts('5 * 3 = 15')).toEqual([{ text: '5 * 3 = 15', em: false }])
    expect(emphasisParts('')).toEqual([])
  })
  it('never lets HTML through: it is text either way', () => {
    expect(emphasisParts('*<b>x</b>*')).toEqual([{ text: '<b>x</b>', em: true }])
  })
  it('strips the stars for plain text', () => {
    expect(withoutEmphasis('Software. *Books that pass.*')).toBe('Software. Books that pass.')
  })
})
