'use client'
// cms/src/components/SyncListmonkButton.tsx
// "Copy existing subscribers to Listmonk": for people who confirmed before Listmonk was connected.
import { useState } from 'react'

export const SyncListmonkButton = () => {
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'failed'>('idle')
  const [message, setMessage] = useState('')

  async function sync() {
    setState('working')
    try {
      const res = await fetch('/api/subscribers/sync-listmonk', { method: 'POST', credentials: 'include' })
      const body = (await res.json()) as { total?: number; copied?: number; failed?: number; error?: string }
      if (!res.ok) throw new Error(body.error ?? `Error ${res.status}`)
      setMessage(
        body.failed
          ? `Copied ${body.copied} of ${body.total}. ${body.failed} failed: check that Listmonk is running.`
          : `Done: ${body.copied} confirmed subscriber${body.copied === 1 ? '' : 's'} in Listmonk.`,
      )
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
        {state === 'working' ? 'Copying…' : 'Copy existing subscribers to Listmonk'}
      </button>
      {message && (
        <span style={{ fontSize: '0.8125rem', color: state === 'failed' ? 'var(--theme-error-500)' : 'inherit' }}>
          {message}
        </span>
      )}
    </span>
  )
}
