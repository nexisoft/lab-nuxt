import { describe, expect, it } from 'vitest'
import { signPreview as cmsSign } from '../cms/src/lib/preview'
import { signPreview, verifyPreview } from '../server/utils/previewSignature'

const SECRET = 'test-secret'
const NOW = Date.parse('2026-12-01T12:00:00Z')
const inAnHour = Math.floor(NOW / 1000) + 3600

const link = (params: Record<string, string>, exp = inAnHour) => ({
  ...params,
  exp: String(exp),
  sig: cmsSign(params, exp, SECRET),
})

describe('signed preview links', () => {
  it('the CMS and the site produce the same signature', () => {
    const params = { campaign: '12', at: '2026-12-12' }
    expect(cmsSign(params, inAnHour, SECRET)).toBe(signPreview(params, inAnHour, SECRET))
  })

  it('accepts a valid link from the CMS', () => {
    expect(verifyPreview(link({ campaign: '12' }), SECRET, NOW)).toBe(true)
  })

  it('rejects an expired link', () => {
    expect(verifyPreview(link({ campaign: '12' }, Math.floor(NOW / 1000) - 1), SECRET, NOW)).toBe(false)
  })

  it('rejects a link edited to show something else', () => {
    expect(verifyPreview({ ...link({ campaign: '12' }), campaign: '13' }, SECRET, NOW)).toBe(false)
    expect(verifyPreview({ ...link({ campaign: '12' }), preset: 'creative' }, SECRET, NOW)).toBe(false)
  })

  it('rejects a wrong secret, a missing secret and a missing signature', () => {
    expect(verifyPreview(link({ campaign: '12' }), 'other', NOW)).toBe(false)
    expect(verifyPreview(link({ campaign: '12' }), undefined, NOW)).toBe(false)
    expect(verifyPreview({ campaign: '12', exp: String(inAnHour) }, SECRET, NOW)).toBe(false)
  })

  it('ignores params that are not part of the preview (utm tags etc.)', () => {
    expect(verifyPreview({ ...link({ campaign: '12' }), utm_source: 'mail' }, SECRET, NOW)).toBe(true)
  })
})
