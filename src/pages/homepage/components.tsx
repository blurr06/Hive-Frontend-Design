import type { CSSProperties } from 'react'
import { HayAiLogo, HayAiLockup, isHayAiLabel } from '../../lib/hayAiBrand'
import type { AssetRow, AttackStage as AttackStageData, CommandAction, CoverageIssue, HealthService, IntegrationData, RemediationTile, StatusCardData, TrendBar } from './data'
import { ChevronFlowIcon } from './icons'

export function insightTone(id: string) {
  if (id === 'exposed') return 'is-red'
  if (id === 'defenses') return 'is-green'
  if (id === 'exploit') return 'is-orange'
  return 'is-amber'
}

export function StatusCard({ label, value, state, tone }: StatusCardData) {
  return (
    <div className="home-status-card">
      <span className={`home-status-label ${isHayAiLabel(label) ? 'is-branded' : ''}`}>
        {isHayAiLabel(label) ? (
          <>
            <HayAiLogo variant="light" size={18} alt="" />
            <span>{label}</span>
          </>
        ) : (
          label
        )}
      </span>
      <div className="home-status-row">
        <span className={`home-status-dot is-${tone}`} aria-hidden="true" />
        <span className="home-status-value">{value}</span>
      </div>
      <span className={`home-status-chip is-${tone}`}>{state}</span>
    </div>
  )
}

export function TrendBarRow({ label, delta, deltaTone, pct, color }: TrendBar) {
  return (
    <div className="home-trend-row">
      <div className="home-trend-head">
        <span className="home-trend-label">{label}</span>
        <span className={`home-trend-delta is-${deltaTone}`}>{delta}</span>
      </div>
      <div className="home-trend-track">
        <span className="home-trend-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export function AssetRowItem({ label, severity, icon: Icon }: AssetRow) {
  const tone =
    severity === 'CRITICAL' ? 'is-critical' : severity === 'HIGH' ? 'is-high' : severity === 'MEDIUM' ? 'is-medium' : 'is-low'

  return (
    <div className="home-asset-row">
      <div className="home-asset-left">
        <span className="home-asset-icon">
          <Icon />
        </span>
        <span className="home-asset-label">{label}</span>
      </div>
      <span className={`home-sev-pill ${tone}`}>{severity}</span>
    </div>
  )
}

export function IntegrationTile({ label, status, tone }: IntegrationData) {
  return (
    <div className="home-integration-tile">
      <span className="home-integration-label">{label}</span>
      <span className={`home-integration-status is-${tone}`}>{status}</span>
    </div>
  )
}

export function AttackStage({ label, icon: Icon, accent, active, onSelect }: AttackStageData & { active: boolean; onSelect: () => void }) {
  return (
    <button type="button" className={`home-attack-stage ${active ? 'is-active' : ''}`} onClick={onSelect} aria-pressed={active}>
      <span className={`home-attack-node ${accent ? 'is-terminal' : ''}`}>
        <Icon />
      </span>
      <span className={`home-attack-label ${accent ? 'is-terminal' : ''}`}>{label}</span>
    </button>
  )
}

export function AttackConnector({ active, delay }: { active: boolean; delay: number }) {
  return (
    <div
      className={`home-attack-connector ${active ? 'is-active' : ''}`}
      style={{ '--connector-delay': `${delay}ms` } as CSSProperties}
      aria-hidden="true"
    >
      <span className="home-attack-connector-line" />
      <span className="home-attack-connector-glow" />
      <span className="home-attack-connector-stream" />
      <span className="home-attack-arrow">
        <ChevronFlowIcon />
      </span>
    </div>
  )
}

export function CoverageIssueCard({ issue, onView }: { issue: CoverageIssue; onView: () => void }) {
  return (
    <article className="home-cover-card">
      <header className="home-cover-head">
        <strong>{issue.title}</strong>
        <button type="button" className="home-cover-link" onClick={onView}>
          VIEW DETAILS
        </button>
      </header>
      <p className="home-cover-impact">{issue.impact}</p>
      <div className="home-cover-chips">
        {issue.chips.map((chip) => (
          <span key={`${issue.id}-${chip.label}`} className={`home-cover-chip is-${chip.tone}`}>
            <span aria-hidden="true" className="home-cover-chip-icon">
              {chip.icon}
            </span>
            {chip.label}
          </span>
        ))}
      </div>
    </article>
  )
}

export function RemediationTileItem({ tile, onClick }: { tile: RemediationTile; onClick: () => void }) {
  const Icon = tile.icon

  return (
    <button type="button" className="home-rem-tile" onClick={onClick}>
      <span className="home-rem-tile-tag">
        <span className="home-rem-tile-icon" aria-hidden="true">
          <Icon />
        </span>
        <span>{tile.tag}</span>
      </span>
      <span className="home-rem-tile-title">{tile.title}</span>
      <span className="home-rem-tile-impact">{tile.impact}</span>
    </button>
  )
}

export function HomeHealthRibbon({ services }: { services: HealthService[] }) {
  return (
    <section className="home-health-ribbon">
      <div className="home-health-label-block">
        <span className="home-health-pulse" aria-hidden="true" />
        <div className="home-health-label-stack">
          <span className="home-health-overline">PLATFORM HEALTH</span>
          <span className="home-health-caption">All 6 services operational · synced 23s ago</span>
        </div>
      </div>
      <div className="home-health-services">
        {services.map((service) => (
          <button key={service.id} type="button" className="home-health-chip">
            <span className={`home-health-chip-dot is-${service.tone}`} aria-hidden="true" />
            <span className="home-health-chip-copy">
              <span className={`home-health-chip-label ${isHayAiLabel(service.label) ? 'is-branded' : ''}`}>
                {isHayAiLabel(service.label) ? (
                  <>
                    <HayAiLogo variant="light" size={17} alt="" />
                    <span>{service.label}</span>
                  </>
                ) : (
                  service.label
                )}
              </span>
              <span className={`home-health-chip-state is-${service.tone}`}>{service.state}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export function HomeCommandStrip({
  actions,
  onAction,
  onGenerate,
  onHistory,
  onCommandPalette,
}: {
  actions: CommandAction[]
  onAction: (action: CommandAction) => void
  onGenerate: () => void
  onHistory: () => void
  onCommandPalette: () => void
}) {
  return (
    <section className="home-command-strip">
      <div className="home-command-head">
        <div className="home-command-title-block">
          <HayAiLogo variant="glow" size={40} className="home-command-logo" alt="" />
          <div className="home-command-copy">
            <strong>
              <HayAiLockup label="Hay AI Copilot" variant="glow" size={18} showLogo={false} />
            </strong>
            <p>Ask, investigate, or auto-remediate — grounded in your live posture</p>
          </div>
        </div>
        <div className="home-command-pills">
          <span className="home-command-pill">
            <span className="home-command-pill-dot is-green" aria-hidden="true" />
            LIVE · CONTEXT AWARE
          </span>
          <span className="home-command-pill">
            <span className="home-command-pill-dot is-blue" aria-hidden="true" />
            MODEL: HAY AI 4.7
          </span>
        </div>
      </div>

      <div className="home-command-entry">
        <button type="button" className="home-command-input" onClick={onCommandPalette}>
          <span className="home-command-search" aria-hidden="true">
            ⌕
          </span>
          <span className="home-command-placeholder">
            Ask Hay AI: "Simulate an exploit on shop.example.com" or "Why is PCI control 8.3 at risk?"
          </span>
        </button>
        <button type="button" className="home-command-hotkey" onClick={onCommandPalette}>
          ⌘ K
        </button>
        <button type="button" className="home-command-generate" onClick={onGenerate}>
          <span>Generate</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>

      <div className="home-command-actions">
        <span className="home-command-actions-label">QUICK ACTIONS</span>
        {actions.map((action) => (
          <button key={action.id} type="button" className="home-command-action" onClick={() => onAction(action)}>
            <span className="home-command-action-symbol" aria-hidden="true">
              {action.symbol}
            </span>
            <span>{action.label}</span>
          </button>
        ))}
        <button type="button" className="home-command-history" onClick={onHistory}>
          2 recent conversations · View history →
        </button>
      </div>
    </section>
  )
}
