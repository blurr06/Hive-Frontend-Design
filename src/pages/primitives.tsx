import type { ReactNode } from 'react'
import { InfoIcon, TrendDownIcon, TrendUpIcon } from '../lib/icons'
import { HayAiInlineText, isHayAiLabel } from '../lib/hayAiBrand'

export type PillTone = 'green' | 'amber' | 'red' | 'blue' | 'purple' | 'slate'

export function StatusPill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return <span className={`status-pill is-${tone}`}>{children}</span>
}

export function Tabs({
  options,
  value,
  onChange,
}: {
  options: { key: string; label: string; count?: number }[]
  value: string
  onChange: (key: string) => void
}) {
  return (
    <div className="tab-row">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          className={`tab-button ${value === opt.key ? 'is-active' : ''}`}
          onClick={() => onChange(opt.key)}
        >
          <span>{opt.label}</span>
          {typeof opt.count === 'number' ? <em>{opt.count}</em> : null}
        </button>
      ))}
    </div>
  )
}

export function SearchControl({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="search-control">
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

export function ActionButton({
  tone = 'ghost',
  icon,
  children,
  onClick,
}: {
  tone?: 'primary' | 'ghost' | 'soft'
  icon?: ReactNode
  children: ReactNode
  onClick: () => void
}) {
  const content =
    typeof children === 'string' && isHayAiLabel(children) ? <HayAiInlineText text={children} variant="light" size={14} /> : children

  return (
    <button type="button" className={`page-action is-${tone}`} onClick={onClick}>
      {icon}
      <span>{content}</span>
    </button>
  )
}

export function KPI({
  label,
  value,
  delta,
  deltaTone,
  hint,
}: {
  label: ReactNode
  value: string
  delta?: string
  deltaTone?: 'green' | 'amber' | 'red' | 'blue'
  hint?: ReactNode
}) {
  const deltaIcon = deltaTone === 'green' ? <TrendUpIcon /> : deltaTone === 'red' ? <TrendDownIcon /> : <InfoIcon />
  const labelContent = typeof label === 'string' && isHayAiLabel(label) ? <HayAiInlineText text={label} variant="light" size={13} /> : label
  const hintContent = typeof hint === 'string' && isHayAiLabel(hint) ? <HayAiInlineText text={hint} variant="light" size={12} /> : hint

  return (
    <article className="kpi-card">
      <div className="kpi-label">
        <span>{labelContent}</span>
        <InfoIcon />
      </div>
      <div className="kpi-value-row">
        <strong>{value}</strong>
        {delta ? (
          <span className={`kpi-delta is-${deltaTone ?? 'blue'}`}>
            {deltaIcon} {delta}
          </span>
        ) : null}
      </div>
      {hint ? <p className="kpi-hint">{hintContent}</p> : null}
    </article>
  )
}
