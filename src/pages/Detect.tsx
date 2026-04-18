import { useMemo, useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, SearchControl, StatusPill, Tabs } from './primitives'
import { ChevronRightIcon, DatabaseIcon, ExportIcon, FilterIcon, PlusIcon, WarningIcon } from '../lib/icons'

/* ------------------------------ Risk Signals ------------------------------ */

type Signal = {
  id: string
  headline: string
  source: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  confidence: number
  firstSeen: string
  asset: string
  state: 'open' | 'triaged' | 'suppressed'
}

const signals: Signal[] = [
  { id: 'SIG-9142', headline: 'Anomalous token exchange from new ASN', source: 'Genesis · behavioral', severity: 'critical', confidence: 94, firstSeen: '3m ago', asset: 'auth-service', state: 'open' },
  { id: 'SIG-9141', headline: 'SBOM drift: log4j-core downgraded', source: 'Codefabrics · build', severity: 'high', confidence: 88, firstSeen: '11m ago', asset: 'orders-api', state: 'triaged' },
  { id: 'SIG-9140', headline: 'Public S3 policy applied to analytics-exports', source: 'Cloud posture', severity: 'high', confidence: 97, firstSeen: '28m ago', asset: 'analytics-exports', state: 'open' },
  { id: 'SIG-9139', headline: 'Secrets pushed to main', source: 'Source Guard', severity: 'critical', confidence: 99, firstSeen: '41m ago', asset: 'payments-gateway', state: 'open' },
  { id: 'SIG-9138', headline: 'Zero-day exposure window (curl)', source: 'Threat intel', severity: 'medium', confidence: 71, firstSeen: '1h ago', asset: 'edge-proxy', state: 'triaged' },
  { id: 'SIG-9137', headline: 'Low-and-slow auth brute force', source: 'Genesis · behavioral', severity: 'medium', confidence: 64, firstSeen: '2h ago', asset: 'identity-broker', state: 'suppressed' },
  { id: 'SIG-9136', headline: 'Cron job writes to /etc without change record', source: 'Host telemetry', severity: 'low', confidence: 58, firstSeen: '3h ago', asset: 'ops-runner-12', state: 'triaged' },
]

export function RiskSignals() {
  const { show } = useToast()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return signals.filter((s) => {
      if (tab !== 'all' && s.state !== tab) return false
      if (!query) return true
      const q = query.toLowerCase()
      return s.headline.toLowerCase().includes(q) || s.asset.toLowerCase().includes(q) || s.source.toLowerCase().includes(q)
    })
  }, [tab, query])

  return (
    <PageShell
      title="Risk Signals"
      description="Weak signals from Genesis, Codefabrics, and partner telemetry that haven't yet earned a verdict. Triage, link to validations, or tune out noise."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Signal filters opened.')}>
            Filters
          </ActionButton>
          <ActionButton icon={<ExportIcon />} onClick={() => show('Signal timeline exported.')}>
            Export
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('Signal rule editor opened.')}>
            New detection
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Signals today" value="1,284" delta="+8%" deltaTone="blue" hint="rolling 24h" />
        <KPI label="Promoted to findings" value="62" delta="+9" deltaTone="green" hint="after validation" />
        <KPI label="Suppressed as noise" value="214" hint="tuning rules in place" />
        <KPI label="Mean triage time" value="11m" delta="-2m" deltaTone="green" hint="p50 · 7d" />
      </section>

      <section className="split-row">
        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Signal stream</h3>
              <p>Confidence-scored and source-attributed</p>
            </div>
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { key: 'all', label: 'All', count: signals.length },
                { key: 'open', label: 'Open', count: signals.filter((s) => s.state === 'open').length },
                { key: 'triaged', label: 'Triaged', count: signals.filter((s) => s.state === 'triaged').length },
                { key: 'suppressed', label: 'Suppressed', count: signals.filter((s) => s.state === 'suppressed').length },
              ]}
            />
          </header>
          <SearchControl value={query} onChange={setQuery} placeholder="Search signal, asset, or source" />
          <ul className="signal-list">
            {filtered.map((s) => (
              <li key={s.id} className={`signal-row is-${s.severity}`}>
                <div className="signal-main">
                  <span className="signal-id">{s.id}</span>
                  <strong>{s.headline}</strong>
                  <span className="signal-source">{s.source} · {s.asset}</span>
                </div>
                <div className="signal-meta">
                  <div className="signal-confidence">
                    <span>confidence</span>
                    <div className="confidence-bar">
                      <div className="confidence-fill" style={{ width: `${s.confidence}%` }} />
                    </div>
                    <em>{s.confidence}%</em>
                  </div>
                  <StatusPill tone={s.severity === 'critical' ? 'red' : s.severity === 'high' ? 'amber' : s.severity === 'medium' ? 'blue' : 'slate'}>
                    {s.severity}
                  </StatusPill>
                  <span className="signal-age">{s.firstSeen}</span>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <aside className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Source health</h3>
              <p>Where signals are flowing from right now</p>
            </div>
          </header>
          <ul className="source-list">
            {[
              { name: 'Genesis · behavioral', rate: '412 / hr', health: 'green' },
              { name: 'Codefabrics · build', rate: '168 / hr', health: 'green' },
              { name: 'Cloud posture', rate: '94 / hr', health: 'amber' },
              { name: 'Threat intel', rate: '51 / hr', health: 'green' },
              { name: 'Host telemetry', rate: '2,104 / hr', health: 'green' },
              { name: 'Source Guard', rate: '38 / hr', health: 'amber' },
            ].map((row) => (
              <li key={row.name}>
                <em className={`source-dot is-${row.health}`} />
                <strong>{row.name}</strong>
                <span>{row.rate}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </PageShell>
  )
}

/* ------------------------------ Asset Inventory ------------------------------ */

type Asset = {
  id: string
  name: string
  type: string
  env: 'prod' | 'staging' | 'dev'
  owner: string
  exposure: 'internet' | 'partner' | 'internal'
  risk: 'critical' | 'high' | 'medium' | 'low'
  lastSeen: string
}

const assets: Asset[] = [
  { id: 'asset-001', name: 'auth-service', type: 'service', env: 'prod', owner: 'Identity', exposure: 'internet', risk: 'critical', lastSeen: 'live' },
  { id: 'asset-002', name: 'payments-gateway', type: 'service', env: 'prod', owner: 'Payments Risk', exposure: 'partner', risk: 'critical', lastSeen: 'live' },
  { id: 'asset-003', name: 'orders-api', type: 'service', env: 'prod', owner: 'Platform', exposure: 'internet', risk: 'high', lastSeen: 'live' },
  { id: 'asset-004', name: 'analytics-exports', type: 's3-bucket', env: 'prod', owner: 'Data Platform', exposure: 'internet', risk: 'high', lastSeen: '2m ago' },
  { id: 'asset-005', name: 'checkout-web', type: 'web-app', env: 'prod', owner: 'Frontend', exposure: 'internet', risk: 'medium', lastSeen: 'live' },
  { id: 'asset-006', name: 'identity-broker', type: 'service', env: 'prod', owner: 'Identity', exposure: 'partner', risk: 'high', lastSeen: 'live' },
  { id: 'asset-007', name: 'pricing-engine', type: 'service', env: 'staging', owner: 'Platform', exposure: 'internal', risk: 'low', lastSeen: '12m ago' },
  { id: 'asset-008', name: 'edge-proxy', type: 'infra', env: 'prod', owner: 'Edge', exposure: 'internet', risk: 'medium', lastSeen: 'live' },
]

export function AssetInventory() {
  const { show } = useToast()
  const [env, setEnv] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = assets.filter((a) => {
    if (env !== 'all' && a.env !== env) return false
    if (!query) return true
    const q = query.toLowerCase()
    return a.name.toLowerCase().includes(q) || a.type.toLowerCase().includes(q) || a.owner.toLowerCase().includes(q)
  })

  return (
    <PageShell
      title="Asset Inventory"
      description="Services, buckets, and infrastructure continuously discovered via Codefabrics and correlated to owners."
      actions={
        <>
          <ActionButton icon={<DatabaseIcon />} onClick={() => show('Discovery scan queued.')}>
            Rescan
          </ActionButton>
          <ActionButton tone="primary" icon={<ExportIcon />} onClick={() => show('Inventory exported.')}>
            Export CSV
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Assets tracked" value="1,842" delta="+21" deltaTone="blue" hint="services · infra · data" />
        <KPI label="Critical-tier" value="126" hint="SLA protected" />
        <KPI label="Internet-exposed" value="248" delta="+3" deltaTone="amber" hint="owner-attributed" />
        <KPI label="Unowned" value="4" delta="-2" deltaTone="green" hint="auto-assigning" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Asset registry</h3>
            <p>Every discovered asset is queryable by env, exposure, and owner</p>
          </div>
          <div className="inline-controls">
            <Tabs
              value={env}
              onChange={setEnv}
              options={[
                { key: 'all', label: 'All', count: assets.length },
                { key: 'prod', label: 'Prod', count: assets.filter((a) => a.env === 'prod').length },
                { key: 'staging', label: 'Staging', count: assets.filter((a) => a.env === 'staging').length },
                { key: 'dev', label: 'Dev', count: assets.filter((a) => a.env === 'dev').length },
              ]}
            />
            <SearchControl value={query} onChange={setQuery} placeholder="Search asset" />
          </div>
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Type</th>
                <th>Env</th>
                <th>Owner</th>
                <th>Exposure</th>
                <th>Risk</th>
                <th>Last seen</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.name}</strong>
                  </td>
                  <td>{a.type}</td>
                  <td>
                    <span className="env-chip">{a.env}</span>
                  </td>
                  <td>{a.owner}</td>
                  <td>
                    <StatusPill tone={a.exposure === 'internet' ? 'red' : a.exposure === 'partner' ? 'amber' : 'slate'}>{a.exposure}</StatusPill>
                  </td>
                  <td>
                    <StatusPill tone={a.risk === 'critical' ? 'red' : a.risk === 'high' ? 'amber' : a.risk === 'medium' ? 'blue' : 'slate'}>
                      {a.risk}
                    </StatusPill>
                  </td>
                  <td>{a.lastSeen}</td>
                  <td className="table-action-col">
                    <button type="button" className="link-inline" onClick={() => show(`Opened ${a.name}.`)}>
                      Open <ChevronRightIcon />
                    </button>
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

void WarningIcon
