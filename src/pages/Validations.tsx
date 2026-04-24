import { useEffect, useMemo, useRef, useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, StatusPill, Tabs } from './primitives'
import {
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  ExportIcon,
  FilterIcon,
  InfoIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  WarningIcon,
} from '../lib/icons'

/* ------------------------------ Validation Runs ------------------------------ */

type ValidationMode = 'BAS' | 'Pentest' | 'Compliance'
type ValidationStatus = 'Completed' | 'Failed' | 'In Progress'
type ValidationOutcome = 'Blocked' | 'Allowed' | 'Mitigating'
type ValidationEnv = 'Production' | 'Staging'
type ValidationAssetGroup = 'Databases' | 'Web Apps' | 'Storage' | 'Infrastructure'
type ValidationTimeFilter = 'Last 24h' | 'Last 7d' | 'Last 30d'

type ValidationResult = {
  timestamp: string
  id: string
  mode: ValidationMode
  asset: string
  assetDetail: string
  assetGroup: ValidationAssetGroup
  env: ValidationEnv
  status: ValidationStatus
  outcome: ValidationOutcome
  timeWindow: ValidationTimeFilter
}

const validationResults: ValidationResult[] = [
  {
    timestamp: '2023-11-20 10:24',
    id: '#BAS-9842',
    mode: 'BAS',
    asset: 'CustomerDB_Prod',
    assetDetail: 'AWS RDS / PostgreSQL',
    assetGroup: 'Databases',
    env: 'Production',
    status: 'Completed',
    outcome: 'Blocked',
    timeWindow: 'Last 24h',
  },
  {
    timestamp: '2023-11-20 09:45',
    id: '#PT-2210',
    mode: 'Pentest',
    asset: 'Web-API-v2',
    assetDetail: 'Azure App Service',
    assetGroup: 'Web Apps',
    env: 'Staging',
    status: 'Failed',
    outcome: 'Allowed',
    timeWindow: 'Last 24h',
  },
  {
    timestamp: '2023-11-20 08:12',
    id: '#CMP-503',
    mode: 'Compliance',
    asset: 'S3_Public_Buckets',
    assetDetail: 'AWS S3 Storage',
    assetGroup: 'Storage',
    env: 'Production',
    status: 'In Progress',
    outcome: 'Mitigating',
    timeWindow: 'Last 24h',
  },
  {
    timestamp: '2023-11-19 23:10',
    id: '#BAS-9841',
    mode: 'BAS',
    asset: 'AuthServer_East',
    assetDetail: 'EC2 / Linux',
    assetGroup: 'Infrastructure',
    env: 'Production',
    status: 'Completed',
    outcome: 'Blocked',
    timeWindow: 'Last 7d',
  },
  {
    timestamp: '2023-11-19 22:55',
    id: '#CMP-502',
    mode: 'Compliance',
    asset: 'K8s_Cluster_Main',
    assetDetail: 'EKS / Kubernetes',
    assetGroup: 'Infrastructure',
    env: 'Production',
    status: 'Completed',
    outcome: 'Blocked',
    timeWindow: 'Last 7d',
  },
]

const validationFilterConfig = {
  mode: {
    label: 'Mode',
    defaultValue: 'All',
    options: ['All', 'BAS', 'Pentest', 'Compliance'] as const,
  },
  asset: {
    label: 'Asset',
    defaultValue: 'All Types',
    options: ['All Types', 'Databases', 'Web Apps', 'Storage', 'Infrastructure'] as const,
  },
  status: {
    label: 'Status',
    defaultValue: 'All Status',
    options: ['All Status', 'Completed', 'Failed', 'In Progress'] as const,
  },
  env: {
    label: 'Env',
    defaultValue: 'All',
    options: ['All', 'Production', 'Staging'] as const,
  },
  time: {
    label: 'Time',
    defaultValue: 'Last 24h',
    options: ['Last 24h', 'Last 7d', 'Last 30d'] as const,
  },
}

type ValidationFilterKey = keyof typeof validationFilterConfig

type ValidationFilterState = {
  mode: (typeof validationFilterConfig.mode.options)[number]
  asset: (typeof validationFilterConfig.asset.options)[number]
  status: (typeof validationFilterConfig.status.options)[number]
  env: (typeof validationFilterConfig.env.options)[number]
  time: (typeof validationFilterConfig.time.options)[number]
}

const defaultValidationFilters: ValidationFilterState = {
  mode: 'All',
  asset: 'All Types',
  status: 'All Status',
  env: 'All',
  time: 'Last 24h',
}

const failingControls = [
  { rank: '#1', title: 'Brute-force SSH Prevention', copy: 'Failing on 12 assets', tone: 'red' as const },
  { rank: '#2', title: 'Privilege Escalation via K8s', copy: 'Failing on 8 assets', tone: 'red' as const },
  { rank: '#3', title: 'S3 Bucket MFA Delete', copy: 'Failing on 5 assets', tone: 'amber' as const },
]

export function ValidationRuns() {
  const { navigate } = useRouter()
  const { show } = useToast()
  const filterBarRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string>(validationResults[0]?.id ?? '')
  const [openFilter, setOpenFilter] = useState<ValidationFilterKey | null>(null)
  const [filters, setFilters] = useState<ValidationFilterState>(defaultValidationFilters)

  const filtered = useMemo(() => {
    return validationResults.filter((result) => {
      if (filters.mode !== 'All' && result.mode !== filters.mode) return false
      if (filters.asset !== 'All Types' && result.assetGroup !== filters.asset) return false
      if (filters.status !== 'All Status' && result.status !== filters.status) return false
      if (filters.env !== 'All' && result.env !== filters.env) return false
      if (filters.time === 'Last 24h' && result.timeWindow !== 'Last 24h') return false
      if (filters.time === 'Last 7d' && result.timeWindow === 'Last 30d') return false

      if (!query.trim()) return true
      const search = query.trim().toLowerCase()
      return (
        result.id.toLowerCase().includes(search) ||
        result.asset.toLowerCase().includes(search) ||
        result.assetDetail.toLowerCase().includes(search) ||
        result.mode.toLowerCase().includes(search)
      )
    })
  }, [filters, query])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!filterBarRef.current) return
      if (!filterBarRef.current.contains(event.target as Node)) {
        setOpenFilter(null)
      }
    }
    window.addEventListener('mousedown', handleOutsideClick)
    return () => window.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    if (!filtered.length) return
    if (!filtered.some((result) => result.id === selected)) {
      setSelected(filtered[0].id)
    }
  }, [filtered, selected])

  const updateFilter = (key: ValidationFilterKey, value: ValidationFilterState[ValidationFilterKey]) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setOpenFilter(null)
  }

  return (
    <main className="validation-results-page">
      <header className="validation-results-head">
        <div className="validation-results-title">
          <h1>Validation Results</h1>
          <p>Unified view of security validation across all environments</p>
        </div>
        <div className="validation-results-actions">
          <button type="button" className="validation-action-button is-soft" onClick={() => show('CSV export queued.')}>
            <ExportIcon />
            <span>Export CSV</span>
          </button>
          <button type="button" className="validation-action-button is-primary" onClick={() => show('Opening new validation wizard.')}>
            <PlusIcon />
            <span>New Validation</span>
          </button>
        </div>
      </header>

      <section className="validation-results-filters" ref={filterBarRef}>
        {(
          Object.keys(validationFilterConfig) as ValidationFilterKey[]
        ).map((key) => (
          <div key={key} className="validation-filter-wrap">
            <button
              type="button"
              className={`validation-filter-chip ${openFilter === key ? 'is-open' : ''}`}
              onClick={() => setOpenFilter((current) => (current === key ? null : key))}
            >
              <span className="validation-filter-chip-label">{validationFilterConfig[key].label}:</span>
              <span className="validation-filter-chip-value">{filters[key]}</span>
              <span className="validation-filter-chip-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            {openFilter === key ? (
              <div className="validation-filter-menu">
                {validationFilterConfig[key].options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`validation-filter-option ${filters[key] === option ? 'is-active' : ''}`}
                    onClick={() => updateFilter(key, option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </section>

      <section className="validation-results-grid">
        <article className="validation-table-card">
          <div className="validation-table-toolbar">
            <label className="validation-results-search">
              <SearchIcon />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search results by ID, Asset, or Mode..."
              />
            </label>
          </div>

          <div className="validation-results-table-wrap">
            <table className="validation-results-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Result ID</th>
                  <th>Mode</th>
                  <th>Target Asset</th>
                  <th>Env</th>
                  <th>Status</th>
                  <th>Outcome</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length ? (
                  filtered.map((result) => (
                    <tr key={result.id} className={result.id === selected ? 'is-selected' : ''} onClick={() => setSelected(result.id)}>
                      <td>{result.timestamp}</td>
                      <td className="validation-result-id">{result.id}</td>
                      <td>
                        <span className={`validation-mode-pill is-${result.mode.toLowerCase().replace(' ', '-')}`}>{result.mode}</span>
                      </td>
                      <td>
                        <div className="validation-asset-cell">
                          <strong>{result.asset}</strong>
                          <span>{result.assetDetail}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`validation-env-pill is-${result.env.toLowerCase()}`}>{result.env}</span>
                      </td>
                      <td>
                        <span className={`validation-status-indicator is-${result.status.toLowerCase().replace(' ', '-')}`}>
                          <span className="validation-status-dot" aria-hidden="true" />
                          <span>{result.status}</span>
                        </span>
                      </td>
                      <td>
                        <span className={`validation-outcome is-${result.outcome.toLowerCase()}`}>
                          {result.outcome === 'Blocked' ? <CheckIcon /> : result.outcome === 'Allowed' ? <WarningIcon /> : <InfoIcon />}
                          <span>{result.outcome}</span>
                        </span>
                      </td>
                      <td className="validation-action-cell">
                        <button
                          type="button"
                          className="validation-view-button"
                          onClick={(event) => {
                            event.stopPropagation()
                            show(`${result.id} report opened.`)
                          }}
                        >
                          View Report
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="validation-empty-state">
                      No validation results match the current search and filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="validation-results-footer">
            <span>Showing {filtered.length} of 124 results</span>
            <div className="validation-pagination">
              {[1, 2, 3].map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`validation-page-button ${page === value ? 'is-active' : ''}`}
                  onClick={() => setPage(value)}
                >
                  {value}
                </button>
              ))}
              <span className="validation-page-gap">…</span>
              <button type="button" className={`validation-page-button ${page === 13 ? 'is-active' : ''}`} onClick={() => setPage(13)}>
                13
              </button>
            </div>
          </footer>
        </article>

        <aside className="validation-results-sidebar">
          <article className="validation-summary-card">
            <header className="validation-sidebar-title">24H SUMMARY</header>
            <div className="validation-summary-top">
              <div>
                <span className="validation-summary-label">Total Scans</span>
                <strong className="validation-summary-value">1,248</strong>
              </div>
              <span className="validation-summary-icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            <div className="validation-summary-progress">
              <div className="validation-summary-progress-head">
                <span>Success Rate</span>
                <strong>94.2%</strong>
              </div>
              <div className="validation-summary-track">
                <span className="validation-summary-fill" />
              </div>
            </div>
            <div className="validation-summary-breakdown">
              <div>
                <span className="is-bas">BAS</span>
                <strong>842</strong>
              </div>
              <div>
                <span className="is-pentest">PT</span>
                <strong>120</strong>
              </div>
              <div>
                <span className="is-compliance">CMP</span>
                <strong>286</strong>
              </div>
            </div>
          </article>

          <article className="validation-failing-card">
            <header className="validation-sidebar-card-head">
              <span className="validation-sidebar-title is-dark">TOP FAILING CONTROLS</span>
              <button type="button" className="validation-card-icon-button" onClick={() => show('Failing controls detail opened.')}>
                <InfoIcon />
              </button>
            </header>
            <div className="validation-failing-list">
              {failingControls.map((control) => (
                <div key={control.rank} className="validation-failing-item">
                  <span className={`validation-failing-rank is-${control.tone}`}>{control.rank}</span>
                  <div className="validation-failing-copy">
                    <strong>{control.title}</strong>
                    <span>{control.copy}</span>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="validation-wide-button" onClick={() => navigate('/validations/findings')}>
              View All Issues
            </button>
          </article>

          <article className="validation-health-card">
            <header className="validation-sidebar-title is-soft">System Health</header>
            <div className="validation-health-legend">
              <span className="validation-health-item">
                <span className="validation-health-dot is-green" aria-hidden="true" />
                Validators Up
              </span>
              <span className="validation-health-item">
                <span className="validation-health-dot is-blue" aria-hidden="true" />
                Scanning
              </span>
            </div>
          </article>
        </aside>
      </section>
    </main>
  )
}

/* ------------------------------ Scheduled ------------------------------ */

const schedules = [
  { id: 'SCH-204', name: 'Hourly critical surface sweep', cadence: 'every 60m', next: 'in 37m', scope: '43 assets', owner: 'Platform Sec', state: 'active' },
  { id: 'SCH-198', name: 'Payments gateway fuzzing', cadence: 'daily 02:00 UTC', next: 'in 6h', scope: '12 assets', owner: 'Payments Risk', state: 'active' },
  { id: 'SCH-193', name: 'Supply chain SBOM diff', cadence: 'every 4h', next: 'in 2h 11m', scope: 'all builds', owner: 'AppSec', state: 'active' },
  { id: 'SCH-187', name: 'Identity broker SAML replay', cadence: 'nightly', next: 'in 11h', scope: '3 IdPs', owner: 'Identity', state: 'paused' },
  { id: 'SCH-181', name: 'Edge rate-limit probe', cadence: 'weekly Mon 06:00', next: 'in 2d', scope: 'edge cluster', owner: 'Edge', state: 'active' },
]

export function Scheduled() {
  const { show } = useToast()
  const [tab, setTab] = useState('all')
  const filtered = tab === 'all' ? schedules : schedules.filter((s) => s.state === tab)

  return (
    <PageShell
      title="Scheduled Validations"
      description="Cadences that run continuously, with owners and next-fire windows you can reschedule any time."
      actions={
        <>
          <ActionButton icon={<CalendarIcon />} onClick={() => show('Calendar view opened.')}>
            Calendar view
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('New schedule wizard launched.')}>
            New schedule
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Active schedules" value="64" delta="+3" deltaTone="green" hint="across 8 teams" />
        <KPI label="Runs in next hour" value="18" hint="top-of-hour burst" />
        <KPI label="Paused" value="5" delta="-1" deltaTone="green" hint="owner review" />
        <KPI label="Coverage (24h)" value="97%" delta="+1%" deltaTone="green" hint="critical surface" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Schedule registry</h3>
            <p>Inherits the same policy engine as one-off validations</p>
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { key: 'all', label: 'All', count: schedules.length },
              { key: 'active', label: 'Active', count: schedules.filter((s) => s.state === 'active').length },
              { key: 'paused', label: 'Paused', count: schedules.filter((s) => s.state === 'paused').length },
            ]}
          />
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Schedule</th>
                <th>Cadence</th>
                <th>Next run</th>
                <th>Scope</th>
                <th>Owner</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.name}</strong>
                  </td>
                  <td>{s.cadence}</td>
                  <td>{s.next}</td>
                  <td>{s.scope}</td>
                  <td>{s.owner}</td>
                  <td>
                    <StatusPill tone={s.state === 'active' ? 'green' : 'amber'}>{s.state}</StatusPill>
                  </td>
                  <td className="table-action-col">
                    <button
                      className="link-inline"
                      type="button"
                      onClick={() => show(s.state === 'active' ? `${s.name} paused.` : `${s.name} resumed.`)}
                    >
                      {s.state === 'active' ? 'Pause' : 'Resume'}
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

/* ------------------------------ Validated Findings ------------------------------ */

type Finding = {
  id: string
  title: string
  asset: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  validated: string
  owner: string
  status: 'new' | 'in-review' | 'accepted' | 'remediated'
}

const findings: Finding[] = [
  { id: 'FND-14821', title: 'JWT replay bypasses MFA', asset: 'auth-service', severity: 'critical', validated: '12m ago', owner: 'Priya R.', status: 'new' },
  { id: 'FND-14820', title: 'S3 bucket lists objects publicly', asset: 'analytics-exports', severity: 'high', validated: '38m ago', owner: 'Zeke A.', status: 'in-review' },
  { id: 'FND-14819', title: 'SAML signature wrapping', asset: 'identity-broker', severity: 'high', validated: '1h ago', owner: 'Priya R.', status: 'in-review' },
  { id: 'FND-14818', title: 'Webhook forgery possible', asset: 'payments-gateway', severity: 'critical', validated: '2h ago', owner: 'Kofi M.', status: 'accepted' },
  { id: 'FND-14817', title: 'IDOR on /orders/:id', asset: 'orders-api', severity: 'medium', validated: '3h ago', owner: 'Tolu O.', status: 'remediated' },
  { id: 'FND-14816', title: 'Open redirect on /auth/return', asset: 'checkout-web', severity: 'low', validated: '4h ago', owner: 'Linh D.', status: 'remediated' },
]

export function ValidatedFindings() {
  const { show } = useToast()
  const [sev, setSev] = useState('all')

  const filtered = sev === 'all' ? findings : findings.filter((f) => f.severity === sev)

  return (
    <PageShell
      title="Validated Findings"
      description="Exploitable vulnerabilities that have been confirmed via replay. Every finding ships with evidence and a reproducible chain."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Owner filter opened.')}>
            Owners
          </ActionButton>
          <ActionButton tone="primary" icon={<ExportIcon />} onClick={() => show('Evidence pack exported.')}>
            Export evidence
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Open findings" value="47" delta="-6" deltaTone="green" hint="all validated" />
        <KPI label="Critical" value="9" delta="-2" deltaTone="green" hint="48h SLA" />
        <KPI label="Mean time to triage" value="18m" delta="-4m" deltaTone="green" hint="p50" />
        <KPI label="Remediated (7d)" value="62" delta="+11" deltaTone="green" hint="auto + manual" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Findings queue</h3>
            <p>Sorted by severity, then validation recency</p>
          </div>
          <Tabs
            value={sev}
            onChange={setSev}
            options={[
              { key: 'all', label: 'All', count: findings.length },
              { key: 'critical', label: 'Critical', count: findings.filter((f) => f.severity === 'critical').length },
              { key: 'high', label: 'High', count: findings.filter((f) => f.severity === 'high').length },
              { key: 'medium', label: 'Medium', count: findings.filter((f) => f.severity === 'medium').length },
              { key: 'low', label: 'Low', count: findings.filter((f) => f.severity === 'low').length },
            ]}
          />
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Finding</th>
                <th>Asset</th>
                <th>Severity</th>
                <th>Validated</th>
                <th>Owner</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((f) => (
                <tr key={f.id}>
                  <td>
                    <strong>{f.id}</strong>
                  </td>
                  <td>{f.title}</td>
                  <td>{f.asset}</td>
                  <td>
                    <StatusPill tone={f.severity === 'critical' ? 'red' : f.severity === 'high' ? 'amber' : f.severity === 'medium' ? 'blue' : 'slate'}>
                      {f.severity}
                    </StatusPill>
                  </td>
                  <td>{f.validated}</td>
                  <td>{f.owner}</td>
                  <td>
                    <StatusPill
                      tone={f.status === 'new' ? 'red' : f.status === 'in-review' ? 'amber' : f.status === 'accepted' ? 'blue' : 'green'}
                    >
                      {f.status}
                    </StatusPill>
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

/* ------------------------------ Blocked / Waiting ------------------------------ */

const blocked = [
  { id: 'BLK-441', scenario: 'Payments fuzzing in prod', reason: 'change-freeze window', owner: 'Payments Risk', policy: 'PCI-CFZ-01', eta: 'Mon 06:00 UTC' },
  { id: 'BLK-440', scenario: 'Identity SAML replay', reason: 'awaiting IdP owner approval', owner: 'Identity', policy: 'IAM-EXT-04', eta: 'waiting on Okta' },
  { id: 'BLK-439', scenario: 'DB tampering test', reason: 'data-classification policy', owner: 'Data Platform', policy: 'DC-TIER1', eta: 'escalated' },
  { id: 'BLK-438', scenario: 'Edge rate-limit probe', reason: 'low-risk, deferred', owner: 'Edge', policy: 'ER-LOW', eta: 'next sprint' },
]

export function BlockedPolicy() {
  const { show } = useToast()
  return (
    <PageShell
      title="Blocked / Waiting (Policy)"
      description="Validations paused by policy, with the human or system we're waiting on made visible."
      actions={
        <ActionButton tone="primary" icon={<CheckIcon />} onClick={() => show('Unblock request submitted.')}>
          Request unblock
        </ActionButton>
      }
    >
      <section className="kpi-grid">
        <KPI label="Currently blocked" value="12" delta="+1" deltaTone="amber" hint="3 critical scenarios" />
        <KPI label="Avg. wait" value="2h 14m" delta="-18m" deltaTone="green" hint="approver response" />
        <KPI label="Auto-unblocked (7d)" value="38" delta="+6" deltaTone="green" hint="policy expiry" />
        <KPI label="Policy SLA breaches" value="1" delta="-2" deltaTone="green" hint="escalated" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Blocked validations</h3>
            <p>Each row links to the policy and the responsible approver</p>
          </div>
        </header>
        <ul className="blocked-list">
          {blocked.map((b) => (
            <li key={b.id}>
              <div className="blocked-head">
                <span className="blocked-id">{b.id}</span>
                <strong>{b.scenario}</strong>
                <StatusPill tone="amber">{b.reason}</StatusPill>
              </div>
              <div className="blocked-meta">
                <span>
                  <LockIcon /> Policy {b.policy}
                </span>
                <span>Owner · {b.owner}</span>
                <span>ETA · {b.eta}</span>
              </div>
              <div className="blocked-actions">
                <button type="button" className="ghost-button" onClick={() => show(`Ping sent to ${b.owner}.`)}>
                  Ping owner
                </button>
                <button type="button" className="link-inline" onClick={() => show(`Opened policy ${b.policy}.`)}>
                  View policy <ChevronRightIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </article>
    </PageShell>
  )
}

void WarningIcon
