// cms/src/access.ts
// Roles: admin (everything), editor (content, campaigns, settings), author (blog posts only).
import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor' | 'author'

const role = (req: PayloadRequest): Role | undefined => (req.user as { role?: Role } | null)?.role

export const isAdmin: Access = ({ req }) => role(req) === 'admin'
export const isEditor: Access = ({ req }) => ['admin', 'editor'].includes(role(req) ?? '')
export const isAuthor: Access = ({ req }) => ['admin', 'editor', 'author'].includes(role(req) ?? '')
export const isAdminField: FieldAccess = ({ req }) => role(req) === 'admin'
export const anyone: Access = () => true

/** Logged-in users see drafts; the public (the Nuxt site) sees published documents only. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Admins manage everyone; other users may only edit themselves. */
export const adminOrSelf: Access = ({ req }) => {
  if (role(req) === 'admin') return true
  return req.user ? { id: { equals: req.user.id } } : false
}
