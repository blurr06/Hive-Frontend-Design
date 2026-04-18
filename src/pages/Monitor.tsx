import { useMemo, useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, SearchControl, StatusPill, Tabs } from './primitives'
import { ChartTooltip, useChartTooltip } from '../lib/chart'
import { BellIcon, ChevronRightIcon, ExportIcon, FilterIcon, PlusIcon, RunIcon, SparklesIcon, WarningIcon } from '../lib/icons'

/* ------------------------------ Trends & Drift ------------------------------ */

const dayLabels = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today']

const trendSeries = [
  { name: 'Critical exploit chains', values: [4, 6, 5, 7, 9, 8, 9], unit: 'chains' },
  { name: 'Posture score (inverted)', values: [42, 44, 45, 48, 46, 44, 41], unit: 'points' },
  { name: 'Config drift events', values: [18, 22, 21, 24, 26, 29, 31], unit: 'events' },
]

function Sparkline({ values, tone, unit = 'value' }: { values: number[]; tone: 'red' | 'amber' | 'blue' | 'green'; unit?: string }) {
  const { tooltip, showAt, hide, ref } = useChartTooltip()
  const [hovered, setHovered] = useState<number | null>(null)
  const max = Math.max(...values)
  const min = Math.min(...values)
  const range = Math.max(1, max - min)
  const points = values.map((v, i) => ({
    x: (i / (values.length - 1)) * 100,
    y: 100 - ((v - min) / range) * 100,
    value: v,
    label: dayLabels[i] ?? `Pt ${i + 1}`,
  }))
  const pts = points.map((p) => `${p.x},${p.y}`).join(' ')
  const stroke = tone === 'red' ? '#ef4444' : tone === 'amber' ? '#f59e0b' : tone === 'green' ? '#10b981' : '#4f46e5'

  const hitWidth = 100 / values.length

  return (
    <div className="chart-wrap sparkline-wrap" ref={ref}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sparkline">
        <polyline fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={pts} />
        {points.map((p, i) => (
          <circle
            key={`dot-${i}`}
            cx={p.x}
            cy={p.y}
            r={hovered === i ? 4.5 : 2.5}
            fill="#fff"
            stroke={stroke}
            strokeWidth={hovered === i ? 2.4 : 1.6}
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'r 120ms ease', pointerEvents: 'none' }}
          />
        ))}
        {points.map((p, i) => (
          <rect
            key={`hit-${i}`}
            x={Math.max(0, p.x - hitWidth / 2)}
            y={0}
            width={hitWidth}
            height={100}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onMouseEnter={(e) => {
              setHovered(i)
              showAt(e.clientX, e.clientY, (
                <>
                  <strong>{p.label}</strong>
                  <span>{p.value} {unit}</span>
                </>
              ))
            }}
            onMouseMove={(e) => showAt(e.clientX, e.clientY, (
              <>
                <strong>{p.label}</strong>
                <span>{p.value} {unit}</span>
              </>
            ))}
            onMouseLeave={() => {
              setHovered(null)
              hide()
            }}
          />
        ))}
      </svg>
      <ChartTooltip tooltip={tooltip} />
    </div>
  )
}

export function TrendsDrift() {
  const { show } = useToast()
  return (
    <PageShell
      title="Trends & Drift"
      description="Week-over-week drift across the posture, with ML-flagged regressions you should care about."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Timeframe filter opened.')}>
            Timeframe
          </ActionButton>
          <ActionButton tone="primary" icon={<ExportIcon />} onClick={() => show('Trend report exported.')}>
            Export report
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Drift events (7d)" value="186" delta="+22" deltaTone="amber" hint="config + policy" />
        <KPI label="Unreviewed regressions" value="7" delta="+2" deltaTone="red" hint="auto-surfaced" />
        <KPI label="Posture score Δ" value="-4.2" delta="-4.2" deltaTone="red" hint="vs. last week" />
        <KPI label="Auto-remediated drift" value="42" delta="+11" deltaTone="green" hint="Hay AI" />
      </section>

      <section className="trend-grid">
        {trendSeries.map((s, idx) => (
          <article key={s.name} className="trend-card">
            <header>
              <strong>{s.name}</strong>
              <span>last 7 days</span>
            </header>
            <Sparkline values={s.values} tone={idx === 0 ? 'red' : idx === 1 ? 'amber' : 'blue'} unit={s.unit} />
            <footer>
              <span>today</span>
              <strong>{s.values[s.values.length - 1]}</strong>
            </footer>
          </article>
        ))}
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Flagged regressions</h3>
            <p>Worth a human look this week</p>
          </div>
        </header>
        <ul className="regression-list">
          {[
            { head: 'auth-service · critical chain spike', body: '4 → 9 critical chains surfaced over 48h. Correlation with new ASN spike.', tone: 'red' },
            { head: 'analytics-exports · config drift', body: 'Public ACL was re-applied twice this week despite revert policy.', tone: 'amber' },
            { head: 'payments-gateway · latency cliff', body: '95p latency +230ms after 2026-04-12 deploy — likely affects failover scenarios.', tone: 'amber' },
          ].map((row) => (
            <li key={row.head} className={`regression-item is-${row.tone}`}>
              <WarningIcon />
              <div>
                <strong>{row.head}</strong>
                <p>{row.body}</p>
              </div>
              <button type="button" className="link-inline" onClick={() => show(`Opened investigation for ${row.head}.`)}>
                Investigate <ChevronRightIcon />
              </button>
            </li>
          ))}
        </ul>
      </article>
    </PageShell>
  )
}

/* ------------------------------ Alerts ------------------------------ */

type Alert = {
  id: string
  title: string
  rule: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  state: 'firing' | 'acknowledged' | 'resolved'
  raised: string
  owner: string
}

const alerts: Alert[] = [
  { id: 'ALT-4421', title: 'Unusual admin token exchange volume', rule: 'auth.tokens.rate', severity: 'critical', state: 'firing', raised: '2m ago', owner: 'Identity' },
  { id: 'ALT-4420', title: 'Public bucket ACL reverted', rule: 'cloud.bucket.public', severity: 'high', state: 'firing', raised: '6m ago', owner: 'Data Platform' },
  { id: 'ALT-4419', title: 'JWT signature mismatch', rule: 'auth.jwt.signature', severity: 'critical', state: 'acknowledged', raised: '21m ago', owner: 'Identity' },
  { id: 'ALT-4418', title: 'Secrets in commit detected', rule: 'git.secrets.push', severity: 'critical', state: 'firing', raised: '38m ago', owner: 'AppSec' },
  { id: 'ALT-4417', title: 'Edge rate-limit spike on /login', rule: 'edge.ratelimit.login', severity: 'medium', state: 'resolved', raised: '1h ago', owner: 'Edge' },
  { id: 'ALT-4416', title: 'Scheduled scan missed window', rule: 'validation.schedule.miss', severity: 'low', state: 'resolved', raised: '2h ago', owner: 'Platform Sec' },
]

export function Alerts() {
  const { navigate } = useRouter()
  const { show } = useToast()
  const [tab, setTab] = useState('all')

  const filtered = alerts.filter((a) => (tab === 'all' ? true : a.state === tab))

  return (
    <PageShell
      title="Alerts"
      description="Everything loud enough to break your flow — ack it, reassign it, or resolve it here."
      actions={
        <>
          <ActionButton icon={<BellIcon />} onClick={() => show('Notification channels reviewed.')}>
            Channels
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('Alert rule builder opened.')}>
            New rule
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Firing" value="14" delta="+3" deltaTone="red" hint="3 critical" />
        <KPI label="Acknowledged" value="8" hint="owner-attributed" />
        <KPI label="Resolved (24h)" value="112" delta="+18" deltaTone="green" hint="auto + manual" />
        <KPI label="Mean time to ack" value="2m 41s" delta="-18s" deltaTone="green" hint="p50" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Alert feed</h3>
            <p>Every rule links to scenario, asset, and runbook</p>
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { key: 'all', label: 'All', count: alerts.length },
              { key: 'firing', label: 'Firing', count: alerts.filter((a) => a.state === 'firing').length },
              { key: 'acknowledged', label: 'Ack', count: alerts.filter((a) => a.state === 'acknowledged').length },
              { key: 'resolved', label: 'Resolved', count: alerts.filter((a) => a.state === 'resolved').length },
            ]}
          />
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert</th>
                <th>Rule</th>
                <th>Severity</th>
                <th>Owner</th>
                <th>Raised</th>
                <th>State</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.title}</strong>
                    <span className="muted-soft">{a.id}</span>
                  </td>
                  <td>
                    <code className="rule-chip">{a.rule}</code>
                  </td>
                  <td>
                    <StatusPill tone={a.severity === 'critical' ? 'red' : a.severity === 'high' ? 'amber' : a.severity === 'medium' ? 'blue' : 'slate'}>
                      {a.severity}
                    </StatusPill>
                  </td>
                  <td>{a.owner}</td>
                  <td>{a.raised}</td>
                  <td>
                    <StatusPill tone={a.state === 'firing' ? 'red' : a.state === 'acknowledged' ? 'amber' : 'green'}>{a.state}</StatusPill>
                  </td>
                  <td className="table-action-col">
                    {a.state === 'firing' ? (
                      <button className="link-inline" type="button" onClick={() => show(`${a.id} acknowledged.`)}>
                        Ack
                      </button>
                    ) : (
                      <button className="link-inline" type="button" onClick={() => navigate('/validations/findings')}>
                        Open <ChevronRightIcon />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </PageShell>
  )
}

/* ------------------------------ Scenario Library ------------------------------ */

type Scenario = {
  id: string
  name: string
  category: 'Identity' | 'AppSec' | 'Cloud' | 'Supply Chain' | 'Data'
  coverage: number
  mitre: string[]
  owner: string
  lastRun: string
  runs30d: number
}

const scenarios: Scenario[] = [
  { id: 'SC-0112', name: 'Credential harvesting chain', category: 'Identity', coverage: 92, mitre: ['T1110', 'T1556', 'T1078'], owner: 'Identity', lastRun: '2m ago', runs30d: 412 },
  { id: 'SC-0108', name: 'JWT tampering exploit', category: 'Identity', coverage: 88, mitre: ['T1606', 'T1078'], owner: 'Identity', lastRun: '12m ago', runs30d: 286 },
  { id: 'SC-0104', name: 'Webhook forgery', category: 'AppSec', coverage: 79, mitre: ['T1071', 'T1190'], owner: 'AppSec', lastRun: '38m ago', runs30d: 142 },
  { id: 'SC-0098', name: 'Public S3 exposure', category: 'Cloud', coverage: 96, mitre: ['T1530'], owner: 'Data Platform', lastRun: '1h ago', runs30d: 318 },
  { id: 'SC-0091', name: 'Log4j dependency abuse', category: 'Supply Chain', coverage: 84, mitre: ['T1190', 'T1059'], owner: 'AppSec', lastRun: '2h ago', runs30d: 104 },
  { id: 'SC-0087', name: 'DB tampering via app layer', category: 'Data', coverage: 71, mitre: ['T1565'], owner: 'Data Platform', lastRun: '4h ago', runs30d: 62 },
]

export function ScenarioLibrary() {
  const { show } = useToast()
  const [cat, setCat] = useState<'all' | Scenario['category']>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return scenarios.filter((s) => {
      if (cat !== 'all' && s.category !== cat) return false
      if (!query) return true
      const q = query.toLowerCase()
      return s.name.toLowerCase().includes(q) || s.mitre.some((m) => m.toLowerCase().includes(q))
    })
  }, [cat, query])

  return (
    <PageShell
      title="Scenario Library"
      description="Every replayable attack chain authored by Genesis and tuned by your team. Pick one, clone it, or run it against any asset."
      actions={
        <>
          <ActionButton icon={<SparklesIcon />} onClick={() => show('Hay AI is drafting a scenario…')}>
            Draft with Hay
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('Scenario editor opened.')}>
            New scenario
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Scenarios available" value="214" delta="+6" deltaTone="green" hint="18 new this quarter" />
        <KPI label="Runs (30d)" value="4,218" delta="+12%" deltaTone="green" hint="across all teams" />
        <KPI label="MITRE technique coverage" value="81%" delta="+3%" deltaTone="green" hint="enterprise matrix" />
        <KPI label="Authored by Hay AI" value="36" hint="reviewer-approved" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Scenario catalog</h3>
            <p>Filter by category or MITRE technique</p>
          </div>
          <div className="inline-controls">
            <Tabs
              value={cat}
              onChange={(v) => setCat(v as any)}
              options={[
                { key: 'all', label: 'All', count: scenarios.length },
                { key: 'Identity', label: 'Identity' },
                { key: 'AppSec', label: 'AppSec' },
                { key: 'Cloud', label: 'Cloud' },
                { key: 'Supply Chain', label: 'Supply Chain' },
                { key: 'Data', label: 'Data' },
              ]}
            />
            <SearchControl value={query} onChange={setQuery} placeholder="Search scenario or MITRE ID" />
          </div>
        </header>
        <div className="scenario-grid">
          {filtered.map((s) => (
            <article key={s.id} className="scenario-card">
              <header>
                <div>
                  <strong>{s.name}</strong>
                  <span>{s.id} · {s.category}</span>
                </div>
                <span className="coverage-chip">{s.coverage}%</span>
              </header>
              <div className="scenario-meta">
                <span>Owner · {s.owner}</span>
                <span>Last run · {s.lastRun}</span>
                <span>30d runs · {s.runs30d}</span>
              </div>
              <div className="mitre-row">
                {s.mitre.map((m) => (
                  <code key={m} className="mitre-chip">{m}</code>
                ))}
              </div>
              <footer>
                <button type="button" className="ghost-button" onClick={() => show(`${s.name} cloned.`)}>
                  Clone
                </button>
                <button type="button" className="primary-button" onClick={() => show(`${s.name} queued.`)}>
                  <RunIcon /> <span>Run now</span>
                </button>
              </footer>
            </article>
          ))}
        </div>
      </article>
    </PageShell>
  )
}
