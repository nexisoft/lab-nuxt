// cms/src/app/robots.ts → /robots.txt on the CMS address.
// Google may fetch the uploaded images (the site's pages show them, and image search lists them),
// but not the admin or the API: those are not pages for visitors. The longer Allow rule wins.
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/api/media/file/', disallow: '/' }] }
}
