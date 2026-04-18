import { useMemo, useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, SearchControl, StatusPill, Tabs } from './primitives'
import {
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  DetailsIcon,
  ExportIcon,
  FilterIcon,
  LockIcon,
  PlusIcon,
  RunIcon,
  WarningIcon,
} from '../lib/icons'

/* ------------------------------ Validation Runs ------------------------------ */

type Run = {
  id: string
  asset: string
  owner: string
  scenario: string
  duration: string
  status: 'running' | 'passed' | 'failed' | 'queued'
  severity: 'critical' | 'high' | 'medium' | 'low'
  started: string
}

const runs: Run[] = [
  { id: 'RUN-8821', asset: 'orders-api', owner: 'Platform Sec', scenario: 'Credential harvest chain', duration: '04:12', status: 'running', severity: 'critical', started: '2m ago' },
  { id: 'RUN-8820', asset: 'checkout-web', owner: 'Identity', scenario: 'Session fixation replay', duration: '02:47', status: 'passed', severity: 'medium', started: '18s ago' },
  { id: 'RUN-8819', asset: 'auth-service', owner: 'Identity', scenario: 'JWT tampering exploit', duration: '05:31', status: 'failed', severity: 'critical', started: '4m ago' },
  { id: 'RUN-8818', asset: 'payments-gateway', owner: 'Payments Risk', scenario: 'Webhook forgery', duration: '00:00', status: 'queued', severity: 'high', started: 'queued' },
  { id: 'RUN-8817', asset: 'pricing-engine', owner: 'Platform Sec', scenario: 'IDOR validation', duration: '01:58', status: 'passed', severity: 'low', started: '11m ago' },
  { id: 'RUN-8816', asset: 'analytics-exports', owner: 'Data Platform', scenario: 'S3 bucket exposure', duration: '03:22', status: 'passed', severity: 'medium', started: '23m ago' },
  { id: 'RUN-8815', asset: 'identity-broker', owner: 'Identity', scenario: 'SAML response tampering', duration: '06:04', status: 'failed', severity: 'high', started: '41m ago' },
  { id: 'RUN-8814', asset: 'edge-proxy', owner: 'Edge', scenario: 'Rate-limit bypass', duration: '02:11', status: 'passed', severity: 'low', started: '52m ago' },
]

export function ValidationRuns() {
  const { navigate } = useRouter()
  const { show } = useToast()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(runs[0].id)

  const filtered = useMemo(() => {
    return runs.filter((r) => {
      if (tab !== 'all' && r.status !== tab) return false
      if (!query) return true
      const q = query.toLowerCase()
      return r.id.toLowerCase().includes(q) || r.asset.toLowerCase().includes(q) || r.scenario.toLowerCase().includes(q)
    })
  }, [tab, query])

  const current = runs.find((r) => r.id === selected) ?? runs[0]

  return (
    <PageShell
      title="Validation Runs"
      description="Every replay of every scenario, timestamped and owner-attributed. Re-trigger with one click — evidence is retained for 90 days."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Advanced filters opened.')}>
            Advanced filters
          </ActionButton>
          <ActionButton icon={<ExportIcon />} onClick={() => show('CSV export queued.')}>
            Export CSV
          </ActionButton>
          <ActionButton tone="primary" icon={<RunIcon />} onClick={() => show('Opening scenario picker.')}>
            Run validation
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Runs (24h)" value="482" delta="+6%" deltaTone="green" hint="rolling window" />
        <KPI label="Passing" value="91.4%" delta="+0.8%" deltaTone="green" hint="target ≥ 90%" />
        <KPI label="Critical failures" value="7" delta="-2" deltaTone="green" hint="escalated to owner" />
        <KPI label="Median duration" value="3m 44s" delta="-12s" deltaTone="green" hint="runtime trend" />
      </section>

      <section className="detail-row">
        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Runs</h3>
              <p>Click a row for the exploit chain and evidence trail</p>
            </div>
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { key: 'all', label: 'All', count: runs.length },
                { key: 'running', label: 'Running', count: runs.filter((r) => r.status === 'running').length },
                { key: 'passed', label: 'Passed', count: runs.filter((r) => r.status === 'passed').length },
                { key: 'failed', label: 'Failed', count: runs.filter((r) => r.status === 'failed').length },
                { key: 'queued', label: 'Queued', count: runs.filter((r) => r.status === 'queued').length },
              ]}
            />
          </header>
          <SearchControl value={query} onChange={setQuery} placeholder="Search run, asset, or scenario" />
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Run</th>
                  <th>Asset</th>
                  <th>Scenario</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Started</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className={r.id === selected ? 'is-selected' : ''} onClick={() => setSelected(r.id)}>
                    <td>
                      <strong>{r.id}</strong>
                    </td>
                    <td>{r.asset}</td>
                    <td>{r.scenario}</td>
                    <td>
                      <StatusPill tone={r.severity === 'critical' ? 'red' : r.severity === 'high' ? 'amber' : r.severity === 'medium' ? 'blue' : 'slate'}>
                        {r.severity}
                      </StatusPill>
                    </td>
                    <td>
                      <StatusPill tone={r.status === 'passed' ? 'green' : r.status === 'failed' ? 'red' : r.status === 'running' ? 'blue' : 'amber'}>
                        {r.status}
                      </StatusPill>
                    </td>
                    <td>{r.started}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <aside className="home-card">
          <header className="home-card-head">
            <div>
              <h3>{current.id}</h3>
              <p>
                <DetailsIcon /> {current.scenario}
              </p>
            </div>
            <StatusPill tone={current.status === 'passed' ? 'green' : current.status === 'failed' ? 'red' : current.status === 'running' ? 'blue' : 'amber'}>
              {current.status}
            </StatusPill>
          </header>
          <dl className="meta-list">
            <dt>Asset</dt>
            <dd>{current.asset}</dd>
            <dt>Owner</dt>
            <dd>{current.owner}</dd>
            <dt>Duration</dt>
            <dd>{current.duration}</dd>
            <dt>Severity</dt>
            <dd>
              <StatusPill tone={current.severity === 'critical' ? 'red' : current.severity === 'high' ? 'amber' : 'blue'}>{current.severity}</StatusPill>
            </dd>
          </dl>
          <h4 className="mini-title">Exploit chain</h4>
          <ol className="chain-list">
            {[
              'Recon · subdomain enumeration (passed)',
              'Credential stuffing (passed)',
              'Session pinning (passed)',
              'Privilege escalation (running)',
              'Data exfil attempt',
              'Telemetry check',
              'Cleanup & evidence',
            ].map((step, idx) => {
              const tone = idx < 3 ? 'done' : idx === 3 ? 'active' : 'pending'
              return (
                <li key={step} className={`chain-step is-${tone}`}>
                  <span className="chain-dot" />
                  <span>{step}</span>
                </li>
              )
            })}
          </ol>
          <footer className="home-card-foot">
            <button type="button" className="ghost-button" onClick={() => show('Re-run queued.')}>
              Re-run
            </button>
            <button type="button" className="primary-button" onClick={() => navigate('/validations/findings')}>
              <span>View findings</span>
              <ChevronRightIcon />
            </button>
          </footer>
        </aside>
      </section>
    </PageShell>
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
