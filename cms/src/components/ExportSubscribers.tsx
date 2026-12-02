// cms/src/components/ExportSubscribers.tsx
// "Download confirmed subscribers (CSV)" above the Subscribers list.
export const ExportSubscribers = () => (
  <div style={{ marginBottom: '1rem' }}>
    <a className="btn btn--style-secondary btn--size-small" href="/api/subscribers/export" download>
      Download confirmed subscribers (CSV)
    </a>
  </div>
)
