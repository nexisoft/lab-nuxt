// cms/src/components/ExportSubscribers.tsx
// Buttons above the Subscribers list: download confirmed subscribers as a spreadsheet, and,
// when Listmonk is set up, jump straight to writing a newsletter there (and copy earlier signups across).
import { SyncListmonkButton } from './SyncListmonkButton'

export const ExportSubscribers = () => {
  const listmonk = process.env.LISTMONK_PUBLIC_URL?.replace(/\/$/, '')
  return (
    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
      <a className="btn btn--style-secondary btn--size-small" href="/api/subscribers/export" download>
        Download confirmed subscribers (CSV)
      </a>
      {listmonk && <SyncListmonkButton />}
      {listmonk && (
        <a
          className="btn btn--style-primary btn--size-small"
          href={`${listmonk}/admin/campaigns/new`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Write a newsletter in Listmonk ↗
        </a>
      )}
    </div>
  )
}
