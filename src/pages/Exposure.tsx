import { useMemo, useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, SearchControl, StatusPill, Tabs } from './primitives'
import {
  ActivityIcon,
  CalendarIcon,
  ChevronRightIcon,
  DatabaseIcon,
  ExportIcon,
  FilterIcon,
  PlusIcon,
  RunIcon,
  SaveIcon,
  ShieldCheckIcon,
  WarningIcon,
} from '../lib/icons'

/* ------------------------------ Active Validation ------------------------------ */

const activeValidationRuns = [
  { id: 'RUN-8821', target: 'orders-api / prod-us-east', status: 'running', severity: 'critical', scenario: 'Credential harvesting chain', step: 'Step 4 of 7', eta: 'ETA 3m' },
  { id: 'RUN-8820', target: 'checkout-web / eu-west', status: 'passed', severity: 'medium', scenario: 'Session fixation replay', step: 'Completed', eta: '18s ago' },
  { id: 'RUN-8819', target: 'auth-service / prod-us-east', status: 'failed', severity: 'critical', scenario: 'JWT tampering exploit', step: 'Failed at step 5', eta: '4m ago' },
  { id: 'RUN-8818', target: 'payments-gateway / prod-us-east', status: 'blocked', severity: 'high', scenario: 'Pre-prod waiting on approver', step: 'Awaiting owner', eta: '8m ago' },
  { id: 'RUN-8817', target: 'pricing-engine / staging', status: 'passed', severity: 'low', scenario: 'IDOR validation', step: 'Completed', eta: '11m ago' },
]

export function ActiveValidation() {
  const { navigate } = useRouter()
  const { show } = useToast()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return activeValidationRuns.filter((r) => {
      if (tab !== 'all' && r.status !== tab) return false
      if (!query) return true
      const q = query.toLowerCase()
      return r.id.toLowerCase().includes(q) || r.target.toLowerCase().includes(q) || r.scenario.toLowerCase().includes(q)
    })
  }, [tab, query])

  return (
    <PageShell
      title="Active Validation Summary"
      description="Monitor exploit-chain validations in-flight across prod and staging. Every run is re-playable, evidence is retained for 90 days."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Filters opened.')}>
            Filters
          </ActionButton>
          <ActionButton tone="soft" icon={<ExportIcon />} onClick={() => show('Evidence bundle queued.')}>
            Export evidence
          </ActionButton>
          <ActionButton tone="primary" icon={<RunIcon />} onClick={() => show('Launching new validation…')}>
            New validation
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Validations today" value="214" delta="+12%" deltaTone="green" hint="vs. last 24h" />
        <KPI label="Critical exploit chains" value="9" delta="+3" deltaTone="red" hint="actively replaying" />
        <KPI label="Mean time to validate" value="6m 14s" delta="-48s" deltaTone="green" hint="rolling 7d" />
        <KPI label="Coverage of top-10 assets" value="96%" delta="+4%" deltaTone="green" hint="MITRE ATT&CK" />
      </section>

      <section className="split-row">
        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Validation stream</h3>
              <p>
                <ActivityIcon /> live queue · refreshes every 15s
              </p>
            </div>
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { key: 'all', label: 'All', count: activeValidationRuns.length },
                { key: 'running', label: 'Running', count: activeValidationRuns.filter((r) => r.status === 'running').length },
                { key: 'passed', label: 'Passed', count: activeValidationRuns.filter((r) => r.status === 'passed').length },
                { key: 'failed', label: 'Failed', count: activeValidationRuns.filter((r) => r.status === 'failed').length },
                { key: 'blocked', label: 'Blocked', count: activeValidationRuns.filter((r) => r.status === 'blocked').length },
              ]}
            />
          </header>
          <SearchControl value={query} onChange={setQuery} placeholder="Filter by run ID, asset, or scenario" />
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Run</th>
                  <th>Target</th>
                  <th>Scenario</th>
                  <th>Severity</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((run) => (
                  <tr key={run.id}>
                    <td>
                      <strong>{run.id}</strong>
                    </td>
                    <td>{run.target}</td>
                    <td>{run.scenario}</td>
                    <td>
                      <StatusPill tone={run.severity === 'critical' ? 'red' : run.severity === 'high' ? 'amber' : run.severity === 'medium' ? 'blue' : 'slate'}>
                        {run.severity}
                      </StatusPill>
                    </td>
                    <td>
                      <span className="muted-soft">{run.step}</span>
                    </td>
                    <td>
                      <StatusPill tone={run.status === 'running' ? 'blue' : run.status === 'passed' ? 'green' : run.status === 'failed' ? 'red' : 'amber'}>
                        {run.status}
                      </StatusPill>
                    </td>
                    <td className="table-action-col">
                      <button className="link-inline" type="button" onClick={() => navigate('/validations/runs')}>
                        Details <ChevronRightIcon />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="table-empty">
                      No runs match the current filters.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </article>

        <aside className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Owner routing</h3>
              <p>Who is picking up the pager when things break</p>
            </div>
          </header>
          <ul className="routing-list">
            {[
              { team: 'Platform Security', live: 3, queue: 'Zeke A., Kofi M.', state: 'on-call' },
              { team: 'Identity', live: 2, queue: 'Priya R.', state: 'on-call' },
              { team: 'Payments Risk', live: 1, queue: 'Escalation', state: 'escalating' },
              { team: 'Detection Eng', live: 4, queue: 'Tolu O., Linh D.', state: 'on-call' },
            ].map((row) => (
              <li key={row.team}>
                <div>
                  <strong>{row.team}</strong>
                  <span>{row.queue}</span>
                </div>
                <div className="routing-meta">
                  <em>{row.live} active</em>
                  <StatusPill tone={row.state === 'escalating' ? 'red' : 'green'}>{row.state}</StatusPill>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </PageShell>
  )
}

/* ------------------------------ Risk Decision ------------------------------ */

const riskDecisions = [
  { id: 'DEC-2214', finding: 'JWT replay on auth-service', owner: 'Priya R.', sla: '2h', status: 'pending', risk: 'critical' },
  { id: 'DEC-2213', finding: 'Exposed S3 analytics-exports', owner: 'Zeke A.', sla: '18h', status: 'accepted', risk: 'high' },
  { id: 'DEC-2212', finding: 'Outdated libwebp in payments-gateway', owner: 'Linh D.', sla: '32h', status: 'mitigated', risk: 'medium' },
  { id: 'DEC-2211', finding: 'Secrets drift in terraform repo', owner: 'Kofi M.', sla: '5h', status: 'pending', risk: 'high' },
  { id: 'DEC-2210', finding: 'OPA policy regression (prod)', owner: 'Tolu O.', sla: 'breached', status: 'escalated', risk: 'critical' },
]

export function RiskDecision() {
  const { show } = useToast()
  const [tab, setTab] = useState('all')

  const filtered = tab === 'all' ? riskDecisions : riskDecisions.filter((r) => r.status === tab)

  return (
    <PageShell
      title="Risk Decision Summary"
      description="Consolidated queue of accept / mitigate / escalate decisions, with SLA clocks and accountable owners."
      actions={
        <>
          <ActionButton icon={<CalendarIcon />} onClick={() => show('Range: last 7 days')}>
            Last 7 days
          </ActionButton>
          <ActionButton tone="primary" icon={<SaveIcon />} onClick={() => show('Decision view saved.')}>
            Save view
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Open decisions" value="47" delta="-6" deltaTone="green" hint="last 24h" />
        <KPI label="Breached SLAs" value="3" delta="+1" deltaTone="red" hint="escalated to Risk Council" />
        <KPI label="Auto-mitigated" value="128" delta="+18" deltaTone="green" hint="via Hay AI" />
        <KPI label="Avg. decision time" value="42m" delta="-11m" deltaTone="green" hint="p95 under 2h" />
      </section>

      <section className="split-row">
        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Decisions in motion</h3>
              <p>Tabbed by state — every row has a clear next step</p>
            </div>
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { key: 'all', label: 'All', count: riskDecisions.length },
                { key: 'pending', label: 'Pending', count: riskDecisions.filter((r) => r.status === 'pending').length },
                { key: 'accepted', label: 'Accepted', count: riskDecisions.filter((r) => r.status === 'accepted').length },
                { key: 'mitigated', label: 'Mitigated', count: riskDecisions.filter((r) => r.status === 'mitigated').length },
                { key: 'escalated', label: 'Escalated', count: riskDecisions.filter((r) => r.status === 'escalated').length },
              ]}
            />
          </header>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Decision</th>
                  <th>Finding</th>
                  <th>Owner</th>
                  <th>SLA</th>
                  <th>Risk</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.id}</strong>
                    </td>
                    <td>{r.finding}</td>
                    <td>{r.owner}</td>
                    <td className={r.sla === 'breached' ? 'sla-breached' : ''}>{r.sla}</td>
                    <td>
                      <StatusPill tone={r.risk === 'critical' ? 'red' : r.risk === 'high' ? 'amber' : 'blue'}>{r.risk}</StatusPill>
                    </td>
                    <td>
                      <StatusPill tone={r.status === 'pending' ? 'amber' : r.status === 'accepted' ? 'green' : r.status === 'mitigated' ? 'blue' : 'red'}>
                        {r.status}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <aside className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Decision rationale</h3>
              <p>Top reasons behind today's outcomes</p>
            </div>
          </header>
          <ul className="rationale-list">
            {[
              { label: 'Business-critical window', share: 34, tone: 'red' },
              { label: 'Compensating control in place', share: 27, tone: 'blue' },
              { label: 'Auto-remediation available', share: 21, tone: 'green' },
              { label: 'Requires architecture review', share: 12, tone: 'amber' },
              { label: 'Deferred for vendor patch', share: 6, tone: 'slate' },
            ].map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                <div className="rationale-bar">
                  <div className={`rationale-fill is-${row.tone}`} style={{ width: `${row.share}%` }} />
                </div>
                <em>{row.share}%</em>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </PageShell>
  )
}

/* ------------------------------ Compliance Readiness ------------------------------ */

const frameworks = [
  { name: 'PCI DSS 4.0', score: 94, status: 'ready', controls: '212 / 224', next: 'Q3 external audit' },
  { name: 'SOC 2 Type II', score: 88, status: 'ready', controls: '118 / 132', next: 'Rolling evidence' },
  { name: 'ISO 27001:2022', score: 76, status: 'at-risk', controls: '94 / 114', next: '2 gaps remain' },
  { name: 'NIST 800-53 rev5', score: 82, status: 'ready', controls: '311 / 374', next: 'Annex A review' },
  { name: 'HIPAA Security Rule', score: 71, status: 'at-risk', controls: '48 / 64', next: 'PHI inventory' },
  { name: 'EU DORA', score: 63, status: 'in-progress', controls: '41 / 72', next: 'ICT vendor map' },
]

export function ComplianceReadiness() {
  const { show } = useToast()
  return (
    <PageShell
      title="Compliance Readiness Snapshot"
      description="Single view across the frameworks that matter to audit, legal, and the board."
      actions={
        <>
          <ActionButton icon={<ExportIcon />} onClick={() => show('Readiness pack exported.')}>
            Export pack
          </ActionButton>
          <ActionButton tone="primary" icon={<ShieldCheckIcon />} onClick={() => show('Continuous control monitoring enabled.')}>
            Enable CCM
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Frameworks tracked" value="12" hint="6 primary · 6 sector" />
        <KPI label="Controls passing" value="87%" delta="+2.4%" deltaTone="green" hint="rolling 30d" />
        <KPI label="Evidence freshness" value="94%" delta="+1.1%" deltaTone="green" hint="< 30 days old" />
        <KPI label="Control exceptions" value="11" delta="-3" deltaTone="green" hint="all with owners" />
      </section>

      <section className="framework-grid">
        {frameworks.map((f) => (
          <article key={f.name} className="framework-card">
            <header>
              <div>
                <strong>{f.name}</strong>
                <span>{f.controls} controls</span>
              </div>
              <StatusPill tone={f.status === 'ready' ? 'green' : f.status === 'at-risk' ? 'amber' : 'blue'}>{f.status}</StatusPill>
            </header>
            <div className="framework-score">
              <div className="framework-bar">
                <div className="framework-fill" style={{ width: `${f.score}%` }} />
              </div>
              <strong>{f.score}</strong>
            </div>
            <footer>
              <span>{f.next}</span>
              <button type="button" className="link-button" onClick={() => show(`Opened ${f.name} workspace.`)}>
                Open <ChevronRightIcon />
              </button>
            </footer>
          </article>
        ))}
      </section>

      <section className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Evidence pipeline</h3>
            <p>Where automated evidence is flowing right now</p>
          </div>
        </header>
        <ul className="evidence-pipeline">
          {[
            { stage: 'Captured', count: 1284, tone: 'blue' },
            { stage: 'Indexed', count: 1240, tone: 'purple' },
            { stage: 'Mapped to control', count: 1189, tone: 'amber' },
            { stage: 'Reviewer-approved', count: 1102, tone: 'green' },
          ].map((s) => (
            <li key={s.stage}>
              <em className={`evidence-dot is-${s.tone}`} />
              <div>
                <strong>{s.count.toLocaleString()}</strong>
                <span>{s.stage}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  )
}

/* ------------------------------ Supply Chain Governance ------------------------------ */

const vendors = [
  { name: 'Stripe', tier: 'Tier 1', score: 'A', exposure: 'low', lastAttest: '4d ago', state: 'operational' },
  { name: 'Okta', tier: 'Tier 1', score: 'A-', exposure: 'medium', lastAttest: '6d ago', state: 'operational' },
  { name: 'Snowflake', tier: 'Tier 1', score: 'B+', exposure: 'medium', lastAttest: '3d ago', state: 'operational' },
  { name: 'Postmark', tier: 'Tier 2', score: 'B', exposure: 'medium', lastAttest: '12d ago', state: 'watch' },
  { name: 'Cloudflare', tier: 'Tier 1', score: 'A', exposure: 'low', lastAttest: '2d ago', state: 'operational' },
  { name: 'Zendesk', tier: 'Tier 2', score: 'C', exposure: 'high', lastAttest: '21d ago', state: 'watch' },
  { name: 'Segment', tier: 'Tier 2', score: 'B-', exposure: 'medium', lastAttest: '9d ago', state: 'operational' },
  { name: 'Twilio', tier: 'Tier 2', score: 'B', exposure: 'medium', lastAttest: '7d ago', state: 'operational' },
]

export function SupplyChainGovernance() {
  const { show } = useToast()
  const [query, setQuery] = useState('')

  const filtered = vendors.filter((v) => v.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <PageShell
      title="Supply Chain Governance"
      description="Tier-by-tier read on third-party risk, attestation freshness, and exposure drift."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Tier filter applied.')}>
            All tiers
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('Vendor onboarding wizard launched.')}>
            Onboard vendor
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Active vendors" value="214" delta="+6" deltaTone="blue" hint="12 tier-1 · 78 tier-2" />
        <KPI label="Watchlist" value="14" delta="+2" deltaTone="amber" hint="SLA attention required" />
        <KPI label="Attestations current" value="91%" delta="+3%" deltaTone="green" hint="SOC/ISO/PenTest" />
        <KPI label="Critical CVEs (vendor)" value="6" delta="-2" deltaTone="green" hint="mitigation underway" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Vendor registry</h3>
            <p>Source of truth for Procurement, Legal, and Risk</p>
          </div>
          <SearchControl value={query} onChange={setQuery} placeholder="Search vendor" />
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Tier</th>
                <th>Score</th>
                <th>Exposure</th>
                <th>Last attestation</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.name}>
                  <td>
                    <strong>{v.name}</strong>
                  </td>
                  <td>{v.tier}</td>
                  <td>
                    <span className="score-chip">{v.score}</span>
                  </td>
                  <td>
                    <StatusPill tone={v.exposure === 'high' ? 'red' : v.exposure === 'medium' ? 'amber' : 'green'}>{v.exposure}</StatusPill>
                  </td>
                  <td>{v.lastAttest}</td>
                  <td>
                    <StatusPill tone={v.state === 'watch' ? 'amber' : 'green'}>{v.state}</StatusPill>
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

/* ------------------------------ Global SBOM ------------------------------ */

const sbomRows = [
  { component: 'openssl', version: '1.1.1k', ecosystem: 'apt', uses: 84, critical: 2, status: 'upgrade' },
  { component: 'log4j-core', version: '2.17.1', ecosystem: 'maven', uses: 36, critical: 0, status: 'ok' },
  { component: 'libwebp', version: '1.2.0', ecosystem: 'apt', uses: 62, critical: 1, status: 'upgrade' },
  { component: 'react', version: '18.2.0', ecosystem: 'npm', uses: 112, critical: 0, status: 'ok' },
  { component: 'urllib3', version: '1.26.15', ecosystem: 'pypi', uses: 91, critical: 0, status: 'ok' },
  { component: 'curl', version: '8.4.0', ecosystem: 'apt', uses: 74, critical: 1, status: 'upgrade' },
  { component: 'lodash', version: '4.17.21', ecosystem: 'npm', uses: 156, critical: 0, status: 'ok' },
  { component: 'go-jwt', version: '3.2.2', ecosystem: 'go', uses: 28, critical: 1, status: 'upgrade' },
]

export function GlobalSBOM() {
  const { show } = useToast()
  const [eco, setEco] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = sbomRows.filter((r) => {
    if (eco !== 'all' && r.ecosystem !== eco) return false
    if (!query) return true
    return r.component.toLowerCase().includes(query.toLowerCase())
  })

  return (
    <PageShell
      title="Global SBOM Summary"
      description="Every component in every artifact, continuously updated from build pipelines and container registries."
      actions={
        <>
          <ActionButton icon={<ExportIcon />} onClick={() => show('CycloneDX bundle generated.')}>
            Export CycloneDX
          </ActionButton>
          <ActionButton tone="primary" icon={<DatabaseIcon />} onClick={() => show('Ingest job queued.')}>
            Refresh index
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Artifacts indexed" value="12,418" delta="+312" deltaTone="green" hint="last build pass" />
        <KPI label="Unique components" value="48,991" hint="npm · pypi · go · maven · apt" />
        <KPI label="Critical CVEs present" value="18" delta="-4" deltaTone="green" hint="with upgrade path" />
        <KPI label="Mean patch latency" value="2.1d" delta="-0.4d" deltaTone="green" hint="from CVE publish" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Component registry</h3>
            <p>Filter by ecosystem and drill to impacted services</p>
          </div>
          <div className="inline-controls">
            <Tabs
              value={eco}
              onChange={setEco}
              options={[
                { key: 'all', label: 'All' },
                { key: 'npm', label: 'npm' },
                { key: 'pypi', label: 'pypi' },
                { key: 'maven', label: 'maven' },
                { key: 'go', label: 'go' },
                { key: 'apt', label: 'apt' },
              ]}
            />
            <SearchControl value={query} onChange={setQuery} placeholder="Search component" />
          </div>
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Version</th>
                <th>Ecosystem</th>
                <th>Uses</th>
                <th>Critical CVEs</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.component}>
                  <td>
                    <strong>{r.component}</strong>
                  </td>
                  <td>{r.version}</td>
                  <td>{r.ecosystem}</td>
                  <td>{r.uses}</td>
                  <td>
                    {r.critical > 0 ? (
                      <span className="critical-cell">
                        <WarningIcon /> {r.critical}
                      </span>
                    ) : (
                      <span className="muted-soft">0</span>
                    )}
                  </td>
                  <td>
                    <StatusPill tone={r.status === 'upgrade' ? 'amber' : 'green'}>{r.status === 'upgrade' ? 'Upgrade' : 'Current'}</StatusPill>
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

