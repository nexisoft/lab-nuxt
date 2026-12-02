'use client'
// cms/src/components/ColorField.tsx
// Colour field for the admin: click the swatch to pick a colour, or type a hex code (#4f46e5).
// Editors who don't know colour codes use the picker; designers paste exact brand codes.
// Stores the same hex text as before, so validation, contrast checks and the site are unchanged.
import { FieldDescription, FieldError, FieldLabel, fieldBaseClass, useField } from '@payloadcms/ui'
import { mergeFieldStyles } from '@payloadcms/ui/shared'
import type { TextFieldClientComponent } from 'payload'
import { useId } from 'react'

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
// The browser's picker only understands #rrggbb.
const toSixDigits = (v: string) => (v.length === 4 ? `#${[...v.slice(1)].map((c) => c + c).join('')}` : v)
const CHECKERBOARD = 'repeating-conic-gradient(var(--theme-elevation-150) 0% 25%, transparent 0% 50%) 50% / 12px 12px'

export const ColorField: TextFieldClientComponent = ({ field, path: pathFromProps, readOnly }) => {
  const path = pathFromProps ?? field.name
  const { value, setValue, showError, errorMessage, disabled } = useField<string | null>({ path })
  const id = useId()
  const text = typeof value === 'string' ? value : ''
  const valid = HEX.test(text)
  const locked = Boolean(readOnly || disabled)

  return (
    <div
      className={[fieldBaseClass, 'text', showError && 'error'].filter(Boolean).join(' ')}
      // Payload's own width handling (--field-width), so rows of colours line up like other fields.
      style={mergeFieldStyles(field)}
    >
      <FieldLabel htmlFor={id} label={field.label} path={path} required={field.required} />
      <div className={`${fieldBaseClass}__wrap`} style={{ position: 'relative' }}>
        <FieldError path={path} showError={showError} message={errorMessage} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label
            title={locked ? undefined : 'Click to pick a colour'}
            style={{
              position: 'relative',
              flex: '0 0 auto',
              width: '2.5rem',
              height: '2.5rem',
              borderRadius: 'var(--style-radius-s, 4px)',
              border: '1px solid var(--theme-elevation-250)',
              background: valid ? text : CHECKERBOARD,
              cursor: locked ? 'default' : 'pointer',
            }}
          >
            <span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>
              Pick a colour
            </span>
            <input
              type="color"
              value={valid ? toSixDigits(text) : '#000000'}
              disabled={locked}
              onChange={(e) => setValue(e.target.value)}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'inherit' }}
            />
          </label>
          <input
            id={id}
            type="text"
            value={text}
            disabled={locked}
            placeholder={field.required ? '#4f46e5' : 'Empty = keep the normal colour'}
            onChange={(e) => setValue(e.target.value.trim() || null)}
            spellCheck={false}
            style={{ flex: '1 1 auto', minWidth: 0, fontFamily: 'var(--font-mono, monospace)' }}
          />
          {!field.required && text && !locked && (
            <button
              type="button"
              onClick={() => setValue(null)}
              title="Remove this colour (keep the normal one)"
              style={{
                flex: '0 0 auto',
                border: 0,
                background: 'none',
                color: 'var(--theme-elevation-500)',
                cursor: 'pointer',
                padding: '0.25rem',
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
