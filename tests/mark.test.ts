// The brand mark is drawn inline: only plain path data may get through.
import { describe, expect, it } from 'vitest'
import { cleanMark } from '../shared/utils/mark'

const N = 'M76.58 479.9C74.98 475.5 71.98 471.1 69.68 466.8Z M401.78 290.3L547.78 457.5L544.58 0Z'

describe('brand mark', () => {
  it('keeps valid paths and their colours, tidying spaces', () => {
    expect(
      cleanMark({
        viewBox: ' 0 0 679.4 623 ',
        paths: [
          { d: `${N}\n`, tone: 'primary' },
          { d: 'M171.58   157.1L169.68 623Z', tone: 'accent' },
        ],
      }),
    ).toEqual({
      viewBox: '0 0 679.4 623',
      paths: [
        { d: N, tone: 'primary' },
        { d: 'M171.58 157.1L169.68 623Z', tone: 'accent' },
      ],
    })
  })

  it('drops anything that is not path data, so nothing but a shape can be drawn', () => {
    const mark = cleanMark({
      viewBox: '0 0 100 100',
      paths: [
        { d: 'M0 0L10 10Z" onload="alert(1)' },
        { d: '<script>alert(1)</script>' },
        { d: 'url(javascript:alert(1))' },
        { d: 'M0 0H10V10Z' },
      ],
    })
    expect(mark?.paths).toEqual([{ d: 'M0 0H10V10Z', tone: 'primary' }])
  })

  it('treats a missing or broken viewBox, or no paths, as no mark', () => {
    expect(cleanMark(undefined)).toBeUndefined()
    expect(cleanMark({ viewBox: '0 0 100', paths: [{ d: 'M0 0Z' }] })).toBeUndefined()
    expect(cleanMark({ viewBox: '0 0 100 100" onload="x', paths: [{ d: 'M0 0Z' }] })).toBeUndefined()
    expect(cleanMark({ viewBox: '0 0 100 100', paths: [] })).toBeUndefined()
    expect(cleanMark({ viewBox: '0 0 100 100', paths: [{ d: '   ' }] })).toBeUndefined()
  })

  it('draws at most 6 paths', () => {
    const paths = Array.from({ length: 9 }, () => ({ d: 'M0 0H1Z' }))
    expect(cleanMark({ viewBox: '0 0 10 10', paths })?.paths).toHaveLength(6)
  })
})
