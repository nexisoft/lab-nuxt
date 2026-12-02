'use client'
// cms/src/components/SyncListmonkButton.tsx
// "Sync with Listmonk now": the same two-way sync that runs every 5 minutes, on demand.
import { useState } from 'react'

export const SyncListmonkButton = () => {
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'failed'>('idle')
  const [message, setMessage] = useState('')

  async function sync() {
    setState('working')
    try {
      const res = await fetch('/api/subscribers/sync-listmonk', { method: 'POST', credentials: 'include' })
      const body = (await res.json()) as {
        copiedToListmonk?: number
        unsubscribedInCms?: number
        unsubscribedInListmonk?: number
        importedFromListmonk?: number
        failed?: number
        error?: string
      }
      if (!res.ok) throw new Error(body.error ?? `Error ${res.status}`)
      const parts = [
        body.copiedToListmonk && `${body.copiedToListmonk} copied to Listmonk`,
        body.importedFromListmonk && `${body.importedFromListmonk} added from Listmonk`,
        body.unsubscribedInCms && `${body.unsubscribedInCms} unsubscribed here (they left in Listmonk)`,
        body.unsubscribedInListmonk && `${body.unsubscribedInListmonk} unsubscribed in Listmonk`,
        body.failed && `${body.failed} failed: is Listmonk running?`,
      ].filter(Boolean)
      setMessage(parts.length ? `${parts.join(' · ')}. Reload to see changes.` : 'Already in sync.')
      setState('done')
    } catch (err) {
      setMessage((err as Error).message)
      setState('failed')
    }
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
      <button
        type="button"
        className="btn btn--style-secondary btn--size-small"
        style={{ margin: 0 }}
        disabled={state === 'working'}
        onClick={sync}
      >
        {state === 'working' ? 'Syncing…' : 'Sync with Listmonk now'}
      </button>
      {message && (
        <span style={{ fontSize: '0.8125rem', color: state === 'failed' ? 'var(--theme-error-500)' : 'inherit' }}>
          {message}
        </span>
      )}
    </span>
  )
}
