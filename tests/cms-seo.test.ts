import { describe, expect, it } from 'vitest'
import robots from '../cms/src/app/robots'
import { MEDIA_CACHE_CONTROL, mediaResponseHeaders } from '../cms/src/collections/Media'

describe('CMS address and search engines', () => {
  it('lets Google fetch uploaded images but not the admin or the API', () => {
    expect(robots().rules).toEqual([{ userAgent: '*', allow: '/api/media/file/', disallow: '/' }])
  })

  it('lets browsers keep uploaded images, but not error responses', () => {
    const file = mediaResponseHeaders({ headers: new Headers({ 'Content-Type': 'image/webp' }) })
    expect(file.get('Cache-Control')).toBe(MEDIA_CACHE_CONTROL)
    const rangeError = mediaResponseHeaders({ headers: new Headers({ 'Content-Range': 'bytes */100' }) })
    expect(rangeError.get('Cache-Control')).toBeNull()
  })
})
