import { startTransition, useDeferredValue, useEffect, useState } from 'react'

type Severity = 'Critical' | 'High' | 'Medium'
type RangeKey = 'today' | 'week' | 'month'
type CoverageKey = 'mitre' | 'pci' | 'nist'
type ComplianceKey = 'board' | 'audit' | 'vendors'

type Decision = {
  id: string
  severity: Severity
  title: string
  owner: string
  eta: string
  impact: string
  summary: string
  businessArea: string
  recommendations: string[]
  actionLabel: string
}

const rangeOptions: Array<{ key: RangeKey; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: '7 Days' },
  { key: 'month', label: '30 Days' },
]

const coverageTabs: Array<{ key: CoverageKey; label: string }> = [
  { key: 'mitre', label: 'MITRE' },
  { key: 'pci', label: 'PCI DSS' },
  { key: 'nist', label: 'NIST' },
]

const complianceTabs: Array<{ key: ComplianceKey; label: string }> = [
  { key: 'board', label: 'Board View' },
  { key: 'audit', label: 'Audit Prep' },
  { key: 'vendors', label: 'Third Party' },
]

const decisions: Decision[] = [
  {
    id: 'payment-gateway',
    severity: 'Critical',
    title: 'Patch auth-token exposure on Payment Gateway API',
    owner: 'AppSec',
    eta: '6h',
    impact: '3 confirmed paths · Revenue impact',
    summary:
      'Critical attack paths still connect identity exposure to payment revenue systems through a leaked service token and incomplete API policy enforcement.',
    businessArea: 'Revenue systems',
    recommendations: [
      'Rotate the exposed token and invalidate stale sessions immediately.',
      'Force validation reruns on the checkout and gateway paths after the patch.',
      'Push the mitigation summary to the CISO board pack once the path is closed.',
    ],
    actionLabel: 'Run validation',
  },
  {
    id: 'orphaned-role',
    severity: 'High',
    title: 'Revoke orphaned service role in prod analytics',
    owner: 'CloudOps',
    eta: '12h',
    impact: 'Privilege escalation path',
    summary:
      'An unused analytics role still grants broad access into customer data services and remains reachable from exposed build agents.',
    businessArea: 'Data platform',
    recommendations: [
      'Disable the role and remove legacy trust relationships.',
      'Validate least-privilege coverage across production analytics clusters.',
      'Notify governance owners that the exception can be closed after rerun.',
    ],
    actionLabel: 'Open runbook',
  },
  {
    id: 'waf-drift',
    severity: 'High',
    title: 'Restore WAF policy drift for checkout edge route',
    owner: 'Edge Team',
    eta: '1d',
    impact: 'External exposure',
    summary:
      'Checkout edge traffic is running with relaxed rate-limiting and a missing validation rule, which increases exploitability on public routes.',
    businessArea: 'Customer edge',
    recommendations: [
      'Restore the baseline WAF policy pack on the checkout route.',
      'Compare the drifted edge config against the approved production template.',
      'Schedule a validation rerun on public edge services once the change lands.',
    ],
    actionLabel: 'Compare configs',
  },
  {
    id: 'transitive-upgrade',
    severity: 'Medium',
    title: 'Upgrade transitive package in customer portal',
    owner: 'Platform',
    eta: '2d',
    impact: 'CVE-2024-24863',
    summary:
      'A medium-severity transitive package issue affects the customer portal path but currently requires additional exploitation prerequisites.',
    businessArea: 'User portal',
    recommendations: [
      'Schedule the upgrade into the next maintenance window.',
      'Attach validation evidence after the library patch clears build gates.',
      'Keep the item visible in the board backlog until the path score drops.',
    ],
    actionLabel: 'Create ticket',
  },
]

const topMetrics: Record<
  RangeKey,
  {
    syncedLabel: string
    scope: string
    exposureIndex: number
    exposureDelta: string
    highPriority: number
    freshness: string
    snapshotNote: string
    concentration: Array<{ label: string; value: number; tone: string }>
    momentum: Array<{ label: string; riskReduced: number; validationsClosed: number }>
    threats: Array<{ title: string; badge: string; tone: string; age: string }>
  }
> = {
  today: {
    syncedLabel: 'Synced 4m ago',
    scope: '126 assets in scope · 9 environments',
    exposureIndex: 684,
    exposureDelta: '-11% vs last month',
    highPriority: 14,
    freshness: '94%',
    snapshotNote:
      'Risk exposure index improved over the last 30 days while validation coverage increased.',
    concentration: [
      { label: 'Identity services', value: 38, tone: 'orange' },
      { label: 'Public edge', value: 26, tone: 'amber' },
      { label: 'Data stores', value: 21, tone: 'gold' },
      { label: 'Third-party software', value: 15, tone: 'blue' },
    ],
    momentum: [
      { label: 'Week 1', riskReduced: 38, validationsClosed: 22 },
      { label: 'Week 2', riskReduced: 54, validationsClosed: 31 },
      { label: 'Week 3', riskReduced: 47, validationsClosed: 39 },
      { label: 'Week 4', riskReduced: 72, validationsClosed: 46 },
    ],
    threats: [
      { title: 'MOVEit exploit chatter', badge: 'Active', tone: 'danger', age: '9m' },
      { title: 'New auth bypass PoC', badge: 'Watch', tone: 'warning', age: '21m' },
      { title: 'PCI evidence gap', badge: 'Due 2d', tone: 'muted', age: '1h' },
    ],
  },
  week: {
    syncedLabel: 'Synced 18m ago',
    scope: '123 assets in scope · 9 environments',
    exposureIndex: 701,
    exposureDelta: '-8% vs last month',
    highPriority: 19,
    freshness: '91%',
    snapshotNote:
      'Exposure remains elevated around identity and customer edge systems, but validation closure is trending in the right direction.',
    concentration: [
      { label: 'Identity services', value: 40, tone: 'orange' },
      { label: 'Public edge', value: 24, tone: 'amber' },
      { label: 'Data stores', value: 20, tone: 'gold' },
      { label: 'Third-party software', value: 16, tone: 'blue' },
    ],
    momentum: [
      { label: 'Week 1', riskReduced: 30, validationsClosed: 18 },
      { label: 'Week 2', riskReduced: 45, validationsClosed: 26 },
      { label: 'Week 3', riskReduced: 51, validationsClosed: 33 },
      { label: 'Week 4', riskReduced: 63, validationsClosed: 40 },
    ],
    threats: [
      { title: 'MOVEit exploit chatter', badge: 'Active', tone: 'danger', age: '22m' },
      { title: 'Identity abuse signals', badge: 'Watch', tone: 'warning', age: '1h' },
      { title: 'Vendor evidence overdue', badge: 'Due 1d', tone: 'muted', age: '3h' },
    ],
  },
  month: {
    syncedLabel: 'Synced 41m ago',
    scope: '126 assets in scope · 11 environments',
    exposureIndex: 742,
    exposureDelta: '+3% vs prior cycle',
    highPriority: 26,
    freshness: '88%',
    snapshotNote:
      'The monthly trend shows broader blast radius from identity and vendor dependencies, with more remediation work still queued than closed.',
    concentration: [
      { label: 'Identity services', value: 42, tone: 'orange' },
      { label: 'Public edge', value: 25, tone: 'amber' },
      { label: 'Data stores', value: 19, tone: 'gold' },
      { label: 'Third-party software', value: 14, tone: 'blue' },
    ],
    momentum: [
      { label: 'Week 1', riskReduced: 22, validationsClosed: 15 },
      { label: 'Week 2', riskReduced: 36, validationsClosed: 23 },
      { label: 'Week 3', riskReduced: 44, validationsClosed: 29 },
      { label: 'Week 4', riskReduced: 52, validationsClosed: 35 },
    ],
    threats: [
      { title: 'Critical edge exploit campaign', badge: 'Active', tone: 'danger', age: '58m' },
      { title: 'Priv-esc regression risk', badge: 'Watch', tone: 'warning', age: '2h' },
      { title: 'ISO evidence drift', badge: 'Due 3d', tone: 'muted', age: '5h' },
    ],
  },
}

const coverageData: Record<
  CoverageKey,
  Array<{ label: string; percent: number; tone: string; note: string }>
> = {
  mitre: [
    { label: 'Endpoint protection', percent: 96, tone: 'green', note: '12 scenarios tested' },
    { label: 'WAF policies', percent: 82, tone: 'blue', note: '9 public paths validated' },
    { label: 'IAM hardening', percent: 74, tone: 'orange', note: '4 inherited role gaps' },
    { label: 'Segmentation rules', percent: 68, tone: 'amber', note: 'Pending east-west rerun' },
  ],
  pci: [
    { label: 'Cardholder data scope', percent: 92, tone: 'green', note: 'Scope map refreshed' },
    { label: 'Compensating controls', percent: 79, tone: 'orange', note: 'WAF drift unresolved' },
    { label: 'Evidence freshness', percent: 71, tone: 'amber', note: '2 artifacts need renewal' },
    { label: 'Third-party coverage', percent: 64, tone: 'blue', note: 'Vendor attestations due' },
  ],
  nist: [
    { label: 'Identify & protect', percent: 89, tone: 'green', note: 'Core baseline healthy' },
    { label: 'Detect coverage', percent: 76, tone: 'blue', note: 'Signals improving' },
    { label: 'Respond readiness', percent: 69, tone: 'orange', note: 'Playbook update pending' },
    { label: 'Recover posture', percent: 61, tone: 'amber', note: 'Validation lagging' },
  ],
}

const complianceData: Record<
  ComplianceKey,
  Array<{ standard: string; score: number; status: string; age: string; tone: string }>
> = {
  board: [
    { standard: 'PCI-DSS v4.0', score: 100, status: 'Ready', age: 'Validated 2h ago', tone: 'green' },
    { standard: 'SOC 2 Type II', score: 92, status: 'At risk', age: 'Validated 1d ago', tone: 'orange' },
    { standard: 'ISO 27001', score: 82, status: 'Needs evidence', age: 'Validated 5d ago', tone: 'amber' },
  ],
  audit: [
    { standard: 'PCI-DSS v4.0', score: 98, status: 'Ready', age: 'Artifacts complete', tone: 'green' },
    { standard: 'SOC 2 Type II', score: 88, status: 'Review required', age: 'Two controls drifting', tone: 'orange' },
    { standard: 'ISO 27001', score: 79, status: 'Prepare evidence', age: 'Owner response pending', tone: 'amber' },
  ],
  vendors: [
    { standard: 'Critical suppliers', score: 91, status: 'Mostly current', age: '8 vendors checked', tone: 'green' },
    { standard: 'Cloud dependencies', score: 84, status: 'Renewals pending', age: '3 attestations due', tone: 'orange' },
    { standard: 'Open source policy', score: 76, status: 'Coverage gap', age: 'SBOM refresh required', tone: 'amber' },
  ],
}

const navGroups = [
  {
    label: 'Main',
    items: [{ label: 'Home', active: true }],
  },
  {
    label: 'Exposure Posture',
    items: [
      { label: 'Validation Runs' },
      { label: 'Scheduled' },
      { label: 'Validated Findings' },
      { label: 'Blocked / Waiting (Policy)' },
    ],
  },
  {
    label: 'Detect (Codefabrics)',
    items: [{ label: 'Risk Signals' }, { label: 'Asset Inventory' }],
  },
]

function App() {
  const [selectedRange, setSelectedRange] = useState<RangeKey>('today')
  const [selectedCoverage, setSelectedCoverage] = useState<CoverageKey>('mitre')
  const [selectedCompliance, setSelectedCompliance] = useState<ComplianceKey>('board')
  const [selectedDecisionId, setSelectedDecisionId] = useState<string>(decisions[0].id)
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const deferredSearch = useDeferredValue(search)
  const metrics = topMetrics[selectedRange]
  const filteredDecisions = decisions.filter((decision) => {
    const query = deferredSearch.trim().toLowerCase()
    if (!query) return true
    return (
      decision.title.toLowerCase().includes(query) ||
      decision.owner.toLowerCase().includes(query) ||
      decision.businessArea.toLowerCase().includes(query) ||
      decision.impact.toLowerCase().includes(query)
    )
  })

  useEffect(() => {
    if (!filteredDecisions.some((item) => item.id === selectedDecisionId)) {
      setSelectedDecisionId(filteredDecisions[0]?.id ?? decisions[0].id)
    }
  }, [filteredDecisions, selectedDecisionId])

  const activeDecision =
    filteredDecisions.find((item) => item.id === selectedDecisionId) ?? filteredDecisions[0] ?? decisions[0]

  return (
    <div className="app-shell">
      <div className={`mobile-scrim ${sidebarOpen ? 'is-open' : ''}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <span />
            <span />
            <span />
          </div>
          <div>
            <div className="brand-title">Hayrok</div>
            <div className="brand-subtitle">Hive</div>
          </div>
          <button className="sidebar-square" aria-label="Open tools">
            <GridIcon />
          </button>
        </div>

        <div className="sidebar-block">
          <div className="sidebar-label">Portal Switcher</div>
          <button className="portal-pill active">
            <LayersIcon />
            <span>User Portal</span>
            <DotMenuIcon />
          </button>
          <button className="portal-pill">
            <ShieldIcon />
            <span>Admin Portal</span>
            <LockIcon />
          </button>
          <button className="portal-pill">
            <RadarIcon />
            <span>Auditor Portal</span>
            <LockIcon />
          </button>
        </div>

        <div className="sidebar-block">
          <div className="sidebar-label">Current Organization</div>
          <button className="org-switcher">
            <span className="org-avatar">OA</span>
            <div className="org-copy">
              <span>ORG A</span>
              <small>Enterprise tenant</small>
            </div>
            <ChevronDownIcon />
          </button>
        </div>

        {navGroups.map((group) => (
          <div className="sidebar-block" key={group.label}>
            <div className="sidebar-label">{group.label}</div>
            <div className="nav-group">
              {group.items.map((item) => (
                <button
                  key={item.label}
                  className={`nav-item ${'active' in item && item.active ? 'active' : ''}`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <button className="explore-button">
          Explore
          <ArrowRightIcon />
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <button className="menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
            <MenuIcon />
          </button>

          <div className="searchbar">
            <SearchIcon />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search decisions, owners, or business areas"
              aria-label="Search decisions"
            />
          </div>

          <div className="topbar-actions">
            <button className="assist-button">
              <SparkIcon />
              Hay Assist
            </button>
            <button className="icon-button" aria-label="Open notifications">
              <BellIcon />
            </button>
            <button className="account-chip">
              <span className="account-avatar">HI</span>
              <span>Hayrok Inc.</span>
              <ChevronDownIcon />
            </button>
          </div>
        </header>

        <div className="breadcrumb-bar">
          <div className="breadcrumbs">
            <span>Home</span>
            <span>/</span>
            <span className="is-accent">Exposure Posture</span>
            <span>/</span>
            <span>Executive Command Center</span>
          </div>
          <div className="sync-pill">
            <span className="status-dot" />
            {metrics.syncedLabel}
          </div>
        </div>

        <main className="dashboard">
          <section className="page-intro">
            <div>
              <div className="eyebrow">Enterprise Home</div>
              <h1>Exposure Posture Command Center</h1>
              <p>
                Prioritized exposure decisions, validation readiness, and executive actions for Hayrok Hive.
              </p>
            </div>

            <div className="intro-actions">
              <div className="range-switcher">
                {rangeOptions.map((option) => (
                  <button
                    key={option.key}
                    className={selectedRange === option.key ? 'active' : ''}
                    onClick={() =>
                      startTransition(() => {
                        setSelectedRange(option.key)
                      })
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <button className="secondary-action">Save view</button>
              <button className="primary-action">{activeDecision.actionLabel}</button>
            </div>
          </section>

          <section className="hero-grid">
            <article className="hero-card">
              <div className="hero-orb" />
              <div className="hero-copy">
                <div className="eyebrow">Priority Risk Story</div>
                <h2>{activeDecision.summary}</h2>
                <p>
                  {activeDecision.businessArea} remains the most exposed business area because current controls do not
                  fully isolate the attack path confirmed by the latest validation run.
                </p>
                <div className="hero-actions">
                  <button className="primary-action">{activeDecision.actionLabel}</button>
                  <button className="ghost-action">Open decision queue</button>
                </div>
                <div className="hero-footnote">{metrics.scope} · 4 active scans</div>
              </div>

              <div className="pulse-panel">
                <div className="eyebrow">Today&apos;s Operating Pulse</div>
                <div className="pulse-metric">
                  <strong>{metrics.exposureIndex}</strong>
                  <span>Risk exposure index</span>
                </div>
                <div className="pulse-metric">
                  <strong>{metrics.highPriority}</strong>
                  <span>High-priority findings</span>
                </div>
                <div className="pulse-metric">
                  <strong>{metrics.freshness}</strong>
                  <span>Validation freshness</span>
                </div>
              </div>
            </article>

            <article className="panel card">
              <div className="panel-header">
                <div>
                  <div className="eyebrow">Board Snapshot</div>
                  <div className="headline-stack">
                    <strong>{metrics.exposureIndex}</strong>
                    <span>/ 850</span>
                  </div>
                </div>
                <span className="trend-chip positive">{metrics.exposureDelta}</span>
              </div>
              <p className="panel-note">{metrics.snapshotNote}</p>
              <div className="bar-list">
                {metrics.concentration.map((item) => (
                  <div className="bar-row" key={item.label}>
                    <div className="bar-topline">
                      <span>{item.label}</span>
                      <strong>{item.value}%</strong>
                    </div>
                    <div className="bar-track">
                      <span className={`bar-fill ${item.tone}`} style={{ width: `${item.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="content-grid">
            <div className="left-column">
              <article className="panel card">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">Priority Decision Queue</div>
                    <h3>What Needs Executive Attention</h3>
                    <p>Ranked by exploitability, blast radius, and business impact.</p>
                  </div>
                  <button className="mini-button">View all</button>
                </div>

                <div className="decision-list">
                  {filteredDecisions.length === 0 ? (
                    <div className="empty-state">No decisions match the current search.</div>
                  ) : (
                    filteredDecisions.map((decision) => (
                      <button
                        key={decision.id}
                        className={`decision-row ${activeDecision.id === decision.id ? 'selected' : ''}`}
                        onClick={() =>
                          startTransition(() => {
                            setSelectedDecisionId(decision.id)
                          })
                        }
                      >
                        <span className={`severity-pill ${decision.severity.toLowerCase()}`}>{decision.severity}</span>
                        <div className="decision-copy">
                          <strong>{decision.title}</strong>
                          <span>
                            Owner {decision.owner} · {decision.impact}
                          </span>
                        </div>
                        <span className="decision-eta">{decision.eta}</span>
                        <span className="review-pill">Review</span>
                      </button>
                    ))
                  )}
                </div>
              </article>

              <div className="triple-grid">
                <article className="panel card">
                  <div className="eyebrow">Exposure Concentration</div>
                  <h3>Where Risk Is Clustering</h3>
                  <p>74% of exploitable exposure is concentrated in three domains.</p>
                  <div className="bar-list">
                    {metrics.concentration.map((item) => (
                      <div className="bar-row" key={item.label}>
                        <div className="bar-topline">
                          <span>{item.label}</span>
                          <strong>{item.value}%</strong>
                        </div>
                        <div className="bar-track">
                          <span className={`bar-fill ${item.tone}`} style={{ width: `${item.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel card">
                  <div className="panel-heading compact">
                    <div>
                      <div className="eyebrow">Validation Coverage</div>
                      <h3>How Controls Are Holding</h3>
                    </div>
                    <div className="chip-tabs">
                      {coverageTabs.map((tab) => (
                        <button
                          key={tab.key}
                          className={selectedCoverage === tab.key ? 'active' : ''}
                          onClick={() =>
                            startTransition(() => {
                              setSelectedCoverage(tab.key)
                            })
                          }
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="coverage-list">
                    {coverageData[selectedCoverage].map((item) => (
                      <div className="coverage-row" key={item.label}>
                        <div>
                          <strong>{item.label}</strong>
                          <span>{item.note}</span>
                        </div>
                        <div className="coverage-value">
                          <span>{item.percent}%</span>
                          <div className="bar-track">
                            <span className={`bar-fill ${item.tone}`} style={{ width: `${item.percent}%` }} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel card">
                  <div className="panel-heading compact">
                    <div>
                      <div className="eyebrow">Compliance Watchlist</div>
                      <h3>Audit Readiness At A Glance</h3>
                    </div>
                    <div className="chip-tabs">
                      {complianceTabs.map((tab) => (
                        <button
                          key={tab.key}
                          className={selectedCompliance === tab.key ? 'active' : ''}
                          onClick={() =>
                            startTransition(() => {
                              setSelectedCompliance(tab.key)
                            })
                          }
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="compliance-list">
                    {complianceData[selectedCompliance].map((item) => (
                      <div className="compliance-row" key={item.standard}>
                        <div>
                          <strong>{item.standard}</strong>
                          <span>{item.age}</span>
                        </div>
                        <div className="compliance-meta">
                          <strong>{item.score}%</strong>
                          <span className={`status-chip ${item.tone}`}>{item.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              </div>

              <div className="bottom-grid">
                <article className="panel card">
                  <div className="panel-heading compact">
                    <div>
                      <div className="eyebrow">Program Momentum</div>
                      <h3>How The Program Is Moving</h3>
                      <p>Risk reduced versus validations closed in the last four operating windows.</p>
                    </div>
                  </div>
                  <div className="legend">
                    <span><i className="legend-dot orange" />Risk reduced</span>
                    <span><i className="legend-dot blue" />Validations closed</span>
                  </div>
                  <div className="momentum-chart">
                    {metrics.momentum.map((point) => (
                      <div className="momentum-column" key={point.label}>
                        <div className="bars">
                          <span className="bar orange" style={{ height: `${point.riskReduced}%` }} />
                          <span className="bar blue" style={{ height: `${point.validationsClosed}%` }} />
                        </div>
                        <span>{point.label}</span>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="panel card">
                  <div className="panel-heading compact">
                    <div>
                      <div className="eyebrow">Executive Action Center</div>
                      <h3>What Teams Are Doing Next</h3>
                      <p>Immediate actions, ownership updates, and board-ready outputs.</p>
                    </div>
                  </div>
                  <div className="action-row">
                    <button className="secondary-action">Export board pack</button>
                    <button className="secondary-action">Create Jira sync</button>
                    <button className="primary-action">Schedule review</button>
                  </div>
                  <div className="activity-list">
                    <div className="activity-item">
                      <i className="legend-dot orange" />
                      <span>AppSec accepted Payment API remediation scope</span>
                      <small>12m</small>
                    </div>
                    <div className="activity-item">
                      <i className="legend-dot blue" />
                      <span>CloudOps queued IAM role cleanup into next runbook window</span>
                      <small>43m</small>
                    </div>
                    <div className="activity-item">
                      <i className="legend-dot purple" />
                      <span>Hay Assist generated the latest executive narrative</span>
                      <small>1h</small>
                    </div>
                    <div className="activity-item">
                      <i className="legend-dot green" />
                      <span>PCI evidence request sent to platform owners</span>
                      <small>3h</small>
                    </div>
                  </div>
                  <div className="pending-banner">
                    <span>5 actions are still awaiting approval before the next board review.</span>
                    <span className="status-chip amber">5 pending</span>
                  </div>
                </article>
              </div>
            </div>

            <div className="right-column">
              <article className="assist-card">
                <div className="eyebrow">Hay Assist Brief</div>
                <h3>AI brief ready for the CISO</h3>
                <ul>
                  {activeDecision.recommendations.map((recommendation) => (
                    <li key={recommendation}>{recommendation}</li>
                  ))}
                </ul>
                <button className="ghost-action light">Generate exec brief</button>
              </article>

              <article className="panel card">
                <div className="eyebrow">Emerging Threats</div>
                <div className="threat-list">
                  {metrics.threats.map((threat) => (
                    <div className="threat-item" key={threat.title}>
                      <div className="threat-copy">
                        <i className={`legend-dot ${threat.tone === 'danger' ? 'red' : threat.tone === 'warning' ? 'orange' : 'amber'}`} />
                        <span>{threat.title}</span>
                      </div>
                      <span className={`status-chip ${threat.tone === 'danger' ? 'red' : threat.tone === 'warning' ? 'orange' : 'amber'}`}>
                        {threat.badge}
                      </span>
                      <small>{threat.age}</small>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

type IconProps = {
  className?: string
}

function SearchIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 21l-4.35-4.35M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z" />
    </svg>
  )
}

function BellIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a4 4 0 0 0-4 4v2.4c0 .65-.2 1.28-.57 1.8L6 13.2V15h12v-1.8l-1.43-2c-.37-.52-.57-1.15-.57-1.8V7a4 4 0 0 0-4-4Zm-2 14a2 2 0 1 0 4 0" />
    </svg>
  )
}

function SparkIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2l1.9 5.1L19 9l-5.1 1.9L12 16l-1.9-5.1L5 9l5.1-1.9L12 2Zm7 13 1 2.6L22.5 19 20 20l-1 2.5L18 20l-2.5-1.4 2.5-1.4 1-2.2ZM5 15l.8 1.9L8 17.8l-2.2.8L5 21l-.8-2.4L2 17.8l2.2-.9L5 15Z" />
    </svg>
  )
}

function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function GridIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z" />
    </svg>
  )
}

function LayersIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 3 9 4.5-9 4.5L3 7.5 12 3Zm0 8.5 9 4.5-9 4.5-9-4.5 9-4.5Z" />
    </svg>
  )
}

function ShieldIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 5 6v5c0 4.5 2.9 8.7 7 10 4.1-1.3 7-5.5 7-10V6l-7-3Zm0 5v8" />
    </svg>
  )
}

function RadarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12h8M12 12l5.5-5.5M12 12a6 6 0 1 0 6 6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function LockIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10V8a5 5 0 1 1 10 0v2M6 10h12v10H6z" />
    </svg>
  )
}

function DotMenuIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  )
}

function ArrowRightIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14m-5-5 5 5-5 5" />
    </svg>
  )
}

function MenuIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export default App
