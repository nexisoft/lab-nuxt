// cms/src/components/ListmonkNavLink.tsx
// "Send a newsletter ↗" at the bottom of the admin menu, opening Listmonk in a new tab.
// Server component: reads LISTMONK_PUBLIC_URL at request time and shows nothing when Listmonk isn't set up.
export const ListmonkNavLink = () => {
  const url = process.env.LISTMONK_PUBLIC_URL?.replace(/\/$/, '')
  if (!url) return null
  return (
    <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--theme-elevation-100)' }}>
      <a className="nav__link" href={`${url}/admin/campaigns`} target="_blank" rel="noopener noreferrer">
        <span className="nav__link-label">Send a newsletter ↗</span>
      </a>
    </div>
  )
}
