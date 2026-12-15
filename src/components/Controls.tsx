import { useId, type ReactNode } from 'react'
import { AlertCircle, Check, Clock3, type LucideIcon } from 'lucide-react'
import { statusLabels } from '../lib/format'
import type { Status, Validation } from '../types'

export function Card({ id, title, description, icon: Icon, children, className = '', aside }: {
  id: string; title: string; description?: string; icon: LucideIcon; children: ReactNode; className?: string; aside?: ReactNode
}) {
  return (
    <section id={id} className={`card ${className}`} aria-labelledby={`${id}-title`}>
      <div className="card-header">
        <div className="section-icon"><Icon size={19} aria-hidden="true" /></div>
        <div className="min-w-0 grow">
          <h2 id={`${id}-title`}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function NumberField({ label, raw, onChange, validation, hint, placeholder, integer, suffix, compact }: {
  label: string; raw: string; onChange: (value: string) => void; validation: Validation; hint?: string
  placeholder?: string; integer?: boolean; suffix?: string; compact?: boolean
}) {
  const id = useId()
  const error = validation.kind === 'invalid' ? validation.message : null
  return (
    <div className={`field ${compact ? 'compact-field' : ''}`}>
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="input-shell">
        <input id={id} type="text" inputMode={integer ? 'numeric' : 'decimal'} value={raw} maxLength={64}
          placeholder={placeholder} onChange={(event) => onChange(event.target.value)}
          aria-invalid={!!error} aria-describedby={error || hint ? `${id}-description` : undefined} spellCheck={false} autoComplete="off" />
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </div>
      {(error || hint) && <p id={`${id}-description`} className={error ? 'field-error' : 'field-hint'} aria-live="polite">{error || hint}</p>}
    </div>
  )
}

export function Choice<T extends string>({ label, value, options, onChange, hiddenLabel }: {
  label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (selected: T) => void; hiddenLabel?: boolean
}) {
  return (
    <label className="field">
      <span className={hiddenLabel ? 'sr-only' : 'field-label'}>{label}</span>
      <select value={value} onChange={(event) => {
        const option = options.find(([key]) => key === event.target.value)
        if (option) onChange(option[0])
      }}>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>
  )
}

export const statusOptions = [['pending', 'Pending / Unknown'], ['met', 'Met'], ['unmet', 'Not met']] as const

export function StatusBadge({ status, children }: { status: Status; children?: ReactNode }) {
  const Icon = status === 'met' ? Check : status === 'unmet' ? AlertCircle : Clock3
  return <span className={`status status-${status}`}><Icon size={14} aria-hidden="true" />{children ?? statusLabels[status]}</span>
}

export function Notice({ children, kind = 'neutral' }: { children: ReactNode; kind?: 'neutral' | 'warning' | 'error' }) {
  return <div className={`notice notice-${kind}`}><AlertCircle size={16} aria-hidden="true" /><div>{children}</div></div>
}
