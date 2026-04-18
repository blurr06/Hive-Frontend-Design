import { useMemo, useState, type SVGProps } from 'react'
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  DetailsIcon,
  ExportIcon,
  FilterIcon,
  InfoIcon,
  MoreIcon,
  SaveIcon,
  SparklesIcon,
} from '../lib/icons'
import { ChartTooltip, useChartTooltip } from '../lib/chart'
import { useToast } from '../lib/toast'

type RangeKey = '7' | '14' | '28' | '90'
type ValidatedView = 'count' | 'severity'

const rangeOptions: Array<{ key: RangeKey; label: string }> = [
  { key: '7', label: 'Last 7 Days' },
  { key: '14', label: 'Last 14 Days' },
  { key: '28', label: 'Last 28 Days' },
  { key: '90', label: 'Last 90 Days' },
]

const executiveActions = [
  { id: 'export-executive-pdf', label: 'Export Executive PDF', description: 'Prepared the latest executive-ready PDF export.' },
  { id: 'schedule-compliance-scan', label: 'Schedule Compliance Scan', description: 'Queued a new compliance validation run for the selected range.' },
  { id: 'view-security-details', label: 'View Security Details', description: 'Opened the underlying security detail context for this summary.' },
]

const complianceSnapshot = [
  { shortLabel: 'PCI', title: 'PCI-DSS v4.0', updated: 'Validated 2h ago', score: '100%', status: 'Pass', tone: 'pass' as const },
  { shortLabel: 'SOC', title: 'SOC 2 Type II', updated: 'Validated 1d ago', score: '92%', status: 'At Risk', tone: 'risk' as const },
  { shortLabel: 'ISO', title: 'ISO 27001', updated: 'Validated 5h ago', score: '--', status: 'Pending', tone: 'pending' as const },
]

const dispositionItems = [
  { label: 'Fixed', percent: '45%', count: '(124)', color: '#10b981', width: '45%' },
  { label: 'Accepted', percent: '25%', count: '(68)', color: '#f59e0b', width: '25%' },
  { label: 'False Positive', percent: '18%', count: '(42)', color: '#94a3b8', width: '18%' },
  { label: 'Deferred', percent: '12%', count: '(28)', color: '#fb7185', width: '12%' },
]

const cveItems = [
  { name: 'CVE-2023-4863', severity: 'CRITICAL' as const, instances: '32 Instances', tone: 'critical' as const, width: '85%' },
  { name: 'CVE-2023-29325', severity: 'HIGH' as const, instances: '24 Instances', tone: 'high' as const, width: '65%' },
  { name: 'CVE-2021-44228', severity: 'HIGH' as const, instances: '18 Instances', tone: 'high' as const, width: '45%' },
]

function WarningWatermark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 96 116" {...props}>
      <path d="M48 10 85 88H11L48 10Z" stroke="currentColor" strokeWidth="4" />
      <path d="M48 40v22M48 74h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="4" />
    </svg>
  )
}

function ShieldWatermark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 56 64" {...props}>
      <path d="M28 6 48 13v13.4c0 13-7.8 23.3-20 30.3C15.8 49.7 8 39.4 8 26.4V13L28 6Z" stroke="currentColor" strokeWidth="3.4" />
      <path d="m20.5 30 5.5 5.5L36.5 25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4" />
    </svg>
  )
}

function ComplianceWatermark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 60 60" {...props}>
      <path d="m14 15 7 7M23 15l7 7M32 15l7 7M20 28l7 7M29 28l7 7" stroke="currentColor" strokeLinecap="round" strokeWidth="3.2" />
    </svg>
  )
}

function InsightWatermark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 140 160" {...props}>
      <circle cx="94" cy="76" r="30" stroke="currentColor" strokeWidth="4" />
      <circle cx="94" cy="76" r="13" stroke="currentColor" strokeWidth="4" />
      <path d="M94 34v13M94 105v13M52 76h13M123 76h13M65 48l9 9M114 97l9 9M65 104l9-9M114 55l9-9" stroke="currentColor" strokeLinecap="round" strokeWidth="4" />
    </svg>
  )
}

type SeriesPoint = { label: string; value: number; note?: string }
type Series = { name: string; color: string; dashed?: boolean; unit: string; points: SeriesPoint[] }

function buildPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return ''
  return points.reduce((acc, p, i) => (i === 0 ? `M${p.x} ${p.y}` : `${acc} L${p.x} ${p.y}`), '')
}

function LineChart({
  width,
  height,
  series,
  yMax,
  markers = [],
  axisLabels,
  axisLabelsVariant,
}: {
  width: number
  height: number
  series: Series[]
  yMax: number
  markers?: Array<{ x: number; label: string }>
  axisLabels: string[]
  axisLabelsVariant?: 'wide'
}) {
  const { tooltip, showAt, hide, ref } = useChartTooltip()
  const [hovered, setHovered] = useState<{ series: number; index: number } | null>(null)

  const paddingL = 12
  const paddingR = 14
  const paddingT = 18
  const paddingB = 26
  const plotW = width - paddingL - paddingR
  const plotH = height - paddingT - paddingB

  const toXY = (i: number, max: number, value: number) => ({
    x: paddingL + (i / (max - 1)) * plotW,
    y: paddingT + (1 - value / yMax) * plotH,
  })

  return (
    <div className={`chart-wrap trend-chart${axisLabelsVariant === 'wide' ? ' is-wide' : ''}`} ref={ref}>
      <svg className="trend-chart-svg" viewBox={`0 0 ${width} ${height}`}>
        <rect x="0.5" y="0.5" width={width - 1} height={height - 1} rx="8" fill="#fff" stroke="#f1f5f9" />
        {/* horizontal grid */}
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1={paddingL} x2={width - paddingR} y1={paddingT + t * plotH} y2={paddingT + t * plotH} stroke="#f1f5f9" />
        ))}
        {/* marker lines (e.g. release tags) */}
        {markers.map((m) => (
          <g key={m.label}>
            <line x1={m.x} x2={m.x} y1={1} y2={height - paddingB} stroke="#cbd5e1" strokeDasharray="3 4" />
            <text x={m.x + 5} y={13} fill="#94a3b8" fontSize="9.5">
              {m.label}
            </text>
          </g>
        ))}
        {/* series */}
        {series.map((s, sIdx) => {
          const ptsXY = s.points.map((p, i) => toXY(i, s.points.length, p.value))
          return (
            <g key={s.name}>
              <path
                d={buildPath(ptsXY)}
                fill="none"
                stroke={s.color}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={s.dashed ? '4 4' : undefined}
              />
              {ptsXY.map((p, i) => {
                const isHovered = hovered?.series === sIdx && hovered.index === i
                return (
                  <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 6 : 3.6}
                    fill="#fff"
                    stroke={s.color}
                    strokeWidth={isHovered ? 2.6 : 1.8}
                    style={{ cursor: 'pointer', transition: 'r 120ms ease' }}
                    onMouseEnter={(e) => {
                      setHovered({ series: sIdx, index: i })
                      showAt(e.clientX, e.clientY, (
                        <>
                          <strong>{s.points[i].label} · {s.name}</strong>
                          <span>{s.points[i].value} {s.unit}</span>
                          {s.points[i].note ? <span className="chart-tooltip-note">{s.points[i].note}</span> : null}
                        </>
                      ))
                    }}
                    onMouseMove={(e) => showAt(e.clientX, e.clientY, (
                      <>
                        <strong>{s.points[i].label} · {s.name}</strong>
                        <span>{s.points[i].value} {s.unit}</span>
                        {s.points[i].note ? <span className="chart-tooltip-note">{s.points[i].note}</span> : null}
                      </>
                    ))}
                    onMouseLeave={() => {
                      setHovered(null)
                      hide()
                    }}
                  />
                )
              })}
            </g>
          )
        })}
      </svg>
      <div className={`chart-axis-labels${axisLabelsVariant === 'wide' ? ' chart-axis-labels-wide' : ''}`}>
        {axisLabels.map((a) => (
          <span key={a}>{a}</span>
        ))}
      </div>
      <ChartTooltip tooltip={tooltip} />
    </div>
  )
}

const riskExposureSeries: Series[] = [
  {
    name: 'Risk Score',
    color: '#f97316',
    unit: 'index',
    points: [
      { label: 'Week 1', value: 58, note: 'Baseline · pre-v2.1' },
      { label: 'Week 2', value: 62, note: 'v2.1.0 release · regression uptick' },
      { label: 'Week 3', value: 71, note: 'v2.1.1 hotfix deployed' },
      { label: 'Week 4', value: 68 },
      { label: 'Today', value: 72, note: 'Current posture · +5.2% vs 30d' },
    ],
  },
  {
    name: 'Exposure',
    color: '#818cf8',
    unit: 'findings',
    points: [
      { label: 'Week 1', value: 42 },
      { label: 'Week 2', value: 48 },
      { label: 'Week 3', value: 44 },
      { label: 'Week 4', value: 52 },
      { label: 'Today', value: 58, note: '+12 this week' },
    ],
  },
]

function RiskExposureChart() {
  return (
    <LineChart
      width={532}
      height={224}
      yMax={100}
      series={riskExposureSeries}
      markers={[
        { x: 106, label: 'v2.1.0' },
        { x: 324, label: 'v2.1.1' },
      ]}
      axisLabels={['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Today']}
      axisLabelsVariant="wide"
    />
  )
}

const velocitySeries: Series[] = [
  {
    name: 'MTTR (24h)',
    color: '#3b82f6',
    unit: 'hours',
    points: [
      { label: 'Week 1', value: 38 },
      { label: 'Week 2', value: 32 },
      { label: 'Week 3', value: 28, note: 'Hay AI auto-triage online' },
      { label: 'Week 4', value: 24 },
    ],
  },
  {
    name: 'MTTV (4h)',
    color: '#818cf8',
    unit: 'hours',
    dashed: true,
    points: [
      { label: 'Week 1', value: 6 },
      { label: 'Week 2', value: 5 },
      { label: 'Week 3', value: 4 },
      { label: 'Week 4', value: 4, note: 'SLA breached 0 times' },
    ],
  },
]

function ResolutionVelocityChart() {
  return (
    <LineChart
      width={446}
      height={196}
      yMax={48}
      series={velocitySeries}
      axisLabels={['Week 1', 'Week 2', 'Week 3', 'Week 4']}
    />
  )
}

const validatedSlices = [
  { label: 'Critical', value: 12, color: '#dc2626', dotClass: 'is-critical' as const, hint: 'Exploit chains replayable in prod' },
  { label: 'High', value: 28, color: '#ea580c', dotClass: 'is-high' as const, hint: 'Privilege escalation + lateral paths' },
  { label: 'Medium', value: 45, color: '#ca8a04', dotClass: 'is-medium' as const, hint: 'Misconfig + weak auth surface' },
  { label: 'Informational', value: 125, color: '#cbd5e1', dotClass: 'is-medium' as const, hint: 'Tracked but non-blocking' },
]

function describeDonutArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const toXY = (a: number) => {
    const rad = ((a - 90) * Math.PI) / 180
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const
  }
  const [sx, sy] = toXY(startAngle)
  const [ex, ey] = toXY(endAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} 1 ${ex} ${ey}`
}

function ValidatedCountView() {
  const { tooltip, showAt, hide, ref } = useChartTooltip()
  const [hovered, setHovered] = useState<number | null>(null)

  const total = validatedSlices.reduce((sum, s) => sum + s.value, 0)
  const size = 180
  const stroke = 26
  const radius = size / 2 - stroke / 2

  let cursor = 0
  const arcs = validatedSlices.map((slice, i) => {
    const fraction = slice.value / total
    const start = cursor * 360
    cursor += fraction
    const end = cursor * 360
    const safeEnd = end - start >= 360 ? start + 359.999 : end
    return { slice, i, d: describeDonutArc(size / 2, size / 2, radius, start, safeEnd) }
  })

  const centerStrong = hovered !== null ? `${validatedSlices[hovered].value}` : `${total}`
  const centerLabel = hovered !== null ? validatedSlices[hovered].label.toUpperCase() : 'TOTAL'

  return (
    <div className="validated-count-view">
      <div className="chart-wrap validated-donut-wrap" ref={ref}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eef2f7" strokeWidth={stroke} />
          {arcs.map(({ slice, i, d }) => (
            <path
              key={slice.label}
              d={d}
              fill="none"
              stroke={slice.color}
              strokeWidth={hovered === i ? stroke + 4 : stroke}
              strokeLinecap="butt"
              style={{ cursor: 'pointer', transition: 'stroke-width 150ms ease', opacity: hovered === null || hovered === i ? 1 : 0.5 }}
              onMouseEnter={(e) => {
                setHovered(i)
                showAt(e.clientX, e.clientY, (
                  <>
                    <strong>{slice.label} · {slice.value}</strong>
                    <span>{Math.round((slice.value / total) * 100)}% of validated findings</span>
                    <span className="chart-tooltip-note">{slice.hint}</span>
                  </>
                ))
              }}
              onMouseMove={(e) => showAt(e.clientX, e.clientY, (
                <>
                  <strong>{slice.label} · {slice.value}</strong>
                  <span>{Math.round((slice.value / total) * 100)}% of validated findings</span>
                  <span className="chart-tooltip-note">{slice.hint}</span>
                </>
              ))}
              onMouseLeave={() => {
                setHovered(null)
                hide()
              }}
            />
          ))}
          <text x={size / 2} y={size / 2 - 2} textAnchor="middle" fontSize="26" fontWeight="700" fill="#0f172a">
            {centerStrong}
          </text>
          <text x={size / 2} y={size / 2 + 18} textAnchor="middle" fontSize="10" fill="#64748b" letterSpacing="1.4">
            {centerLabel}
          </text>
        </svg>
        <ChartTooltip tooltip={tooltip} />
      </div>
      <div className="validated-legend">
        {validatedSlices.slice(0, 3).map((s) => (
          <div key={s.label} className="validated-legend-row">
            <span className="validated-legend-label">
              <span className={`severity-dot ${s.dotClass}`} />
              {s.label}
            </span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ExposureSummary() {
  const { show } = useToast()
  const [selectedRange, setSelectedRange] = useState<RangeKey>('28')
  const [validatedView, setValidatedView] = useState<ValidatedView>('count')
  const [rangeOpen, setRangeOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const selectedRangeLabel = useMemo(
    () => rangeOptions.find((option) => option.key === selectedRange)?.label ?? 'Last 28 Days',
    [selectedRange],
  )

  return (
    <main className="dashboard">
      <section className="dashboard-toolbar">
        <div className="toolbar-left">
          <div className="toolbar-range-wrap">
            <button
              className={`range-button ${rangeOpen ? 'is-open' : ''}`}
              onClick={() => setRangeOpen((v) => !v)}
              type="button"
            >
              <CalendarIcon />
              <span>{selectedRangeLabel}</span>
              <ChevronDownIcon />
            </button>
            {rangeOpen ? (
              <div className="menu-popover range-menu">
                {rangeOptions.map((option) => (
                  <button
                    key={option.key}
                    className={`menu-option ${selectedRange === option.key ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSelectedRange(option.key)
                      setRangeOpen(false)
                      show(`${option.label} applied.`)
                    }}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <span className="toolbar-divider" />

          <button
            className={`filter-button ${filtersOpen ? 'is-open' : ''}`}
            onClick={() => setFiltersOpen((v) => !v)}
            type="button"
          >
            <FilterIcon />
            <span>Filter</span>
          </button>
        </div>

        <button className="save-button" onClick={() => show('Current view saved.')} type="button">
          <SaveIcon />
          <span>Save View</span>
        </button>
      </section>

      {filtersOpen ? (
        <div className="filter-chip-row">
          <button className="filter-chip" onClick={() => show('Severity: All severities.')} type="button">
            All severities
          </button>
          <button className="filter-chip" onClick={() => show('Scope: Production.')} type="button">
            Production
          </button>
          <button className="filter-chip" onClick={() => show('Business: Revenue critical.')} type="button">
            Revenue critical
          </button>
        </div>
      ) : null}

      <section className="metrics-grid">
        <article className="metric-card">
          <WarningWatermark className="metric-watermark metric-watermark-warning" />
          <div className="metric-header">
            <span className="metric-label">Risk Exposure Index</span>
            <InfoIcon className="metric-info" />
          </div>
          <div className="metric-value-row">
            <strong>720</strong>
            <span>/ 850</span>
          </div>
          <div className="metric-bar">
            <span className="metric-bar-fill is-risk" />
          </div>
          <div className="metric-footer">
            <span className="delta-pill is-danger">+5.2%</span>
            <span className="metric-note">vs last 30 days</span>
          </div>
        </article>

        <article className="metric-card">
          <ShieldWatermark className="metric-watermark metric-watermark-shield" />
          <div className="metric-header">
            <span className="metric-label">Exploitability Coverage</span>
          </div>
          <div className="metric-value-row">
            <strong>12%</strong>
            <span>of findings</span>
          </div>
          <p className="metric-copy">Have validated exploit paths</p>
          <div className="metric-dual">
            <button className="mini-stat mini-stat-primary" onClick={() => show('15 validated paths in scope.')} type="button">
              <strong>15</strong>
              <span>PATHS</span>
            </button>
            <button className="mini-stat" onClick={() => show('3 critical validated paths remain open.')} type="button">
              <strong>3</strong>
              <span>CRITICAL</span>
            </button>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Control Effectiveness</span>
            <InfoIcon className="metric-info" />
          </div>
          <div className="metric-value-row">
            <strong>84%</strong>
            <span className="metric-positive">Effective</span>
          </div>
          <p className="metric-copy">Derived from BAS &amp; regression</p>
          <div className="metric-inline-bars">
            <div className="metric-inline-row">
              <div className="metric-inline-top">
                <span>Endpoint Protection</span>
                <strong>92%</strong>
              </div>
              <div className="metric-bar metric-bar-thin">
                <span className="metric-bar-fill is-green" />
              </div>
            </div>
            <div className="metric-inline-row">
              <div className="metric-inline-top">
                <span>Network Segmentation</span>
                <strong>68%</strong>
              </div>
              <div className="metric-bar metric-bar-thin">
                <span className="metric-bar-fill is-gold" />
              </div>
            </div>
          </div>
        </article>

        <article className="metric-card">
          <ComplianceWatermark className="metric-watermark metric-watermark-compliance" />
          <div className="metric-header">
            <span className="metric-label">Compliance Readiness</span>
          </div>
          <div className="compliance-mini-grid">
            <button className="compliance-mini-card" onClick={() => show('SOC 2 readiness is at 98%.')} type="button">
              <span>SOC 2</span>
              <strong className="is-green">98%</strong>
            </button>
            <button className="compliance-mini-card" onClick={() => show('PCI-DSS readiness is at 100%.')} type="button">
              <span>PCI-DSS</span>
              <strong className="is-green">100%</strong>
            </button>
            <button className="compliance-mini-card" onClick={() => show('NIST readiness is at 82%.')} type="button">
              <span>NIST</span>
              <strong className="is-orange">82%</strong>
            </button>
            <button className="compliance-mini-link" onClick={() => show('All compliance readiness entries.')} type="button">
              <ChevronRightIcon />
              <span>View All</span>
            </button>
          </div>
        </article>
      </section>

      <section className="insight-grid">
        <article className="insight-card">
          <InsightWatermark className="insight-watermark" />
          <div className="insight-badge">
            <SparklesIcon />
          </div>
          <div className="insight-copy-block">
            <h2>Executive Insights</h2>
            <p>
              Analysis of recent scans indicates <strong>3 exploitable attack paths</strong> that directly impact
              revenue-critical services in the Production environment. The primary vector involves a misconfigured
              container (CVE-2024-2118) combined with weak API controls.
            </p>
            <div className="insight-actions">
              <span className="confidence-pill">Confidence: High (94%)</span>
              <button className="ghost-link" onClick={() => show('Full executive analysis opened.')} type="button">
                <span>Read full analysis</span>
                <ChevronRightIcon />
              </button>
            </div>
          </div>
        </article>

        <article className="actions-card">
          <h3>Executive Actions</h3>
          <div className="actions-stack">
            {executiveActions.map((item) => (
              <button key={item.id} className="action-row" onClick={() => show(item.description)} type="button">
                <span className="action-row-main">
                  <span className="action-icon">
                    {item.id === 'export-executive-pdf' ? <ExportIcon /> : null}
                    {item.id === 'schedule-compliance-scan' ? <ClockIcon /> : null}
                    {item.id === 'view-security-details' ? <DetailsIcon /> : null}
                  </span>
                  <span>{item.label}</span>
                </span>
                <ChevronRightIcon />
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="analytics-grid">
        <article className="card chart-card">
          <div className="card-header">
            <div>
              <div className="card-title-row">
                <h3>Risk &amp; Exposure Trends</h3>
                <InfoIcon className="card-info" />
              </div>
              <p>Correlated with Release Markers</p>
            </div>
            <div className="card-legend">
              <span className="legend-item">
                <span className="legend-dot is-orange" />
                Risk Score
              </span>
              <span className="legend-item">
                <span className="legend-dot is-purple" />
                Exposure
              </span>
            </div>
          </div>
          <RiskExposureChart />
        </article>

        <article className="card compliance-card">
          <div className="card-header">
            <div>
              <h3>Compliance Snapshot</h3>
            </div>
            <button className="icon-button-subtle" onClick={() => show('More compliance options opened.')} type="button">
              <MoreIcon />
            </button>
          </div>
          <div className="compliance-list">
            {complianceSnapshot.map((item) => (
              <button key={item.title} className="compliance-row" onClick={() => show(`${item.title} selected.`)} type="button">
                <span className="compliance-row-main">
                  <span className="compliance-badge">{item.shortLabel}</span>
                  <span className="compliance-copy">
                    <strong>{item.title}</strong>
                    <span>{item.updated}</span>
                  </span>
                </span>
                <span className={`compliance-score compliance-score-${item.tone}`}>
                  <strong>{item.score}</strong>
                  <span>{item.status}</span>
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="status-grid">
        <article className="card validated-card">
          <div className="card-header">
            <h3>Validated Findings</h3>
            <div className="tab-switch">
              <button className={validatedView === 'count' ? 'is-active' : ''} onClick={() => setValidatedView('count')} type="button">
                Count
              </button>
              <button className={validatedView === 'severity' ? 'is-active' : ''} onClick={() => setValidatedView('severity')} type="button">
                Severity
              </button>
            </div>
          </div>

          {validatedView === 'count' ? (
            <ValidatedCountView />
          ) : (
            <div className="validated-severity-view">
              <div className="validated-severity-row">
                <div className="validated-severity-top">
                  <span>Critical</span>
                  <strong>12</strong>
                </div>
                <div className="metric-bar metric-bar-thin">
                  <span className="metric-bar-fill is-critical" style={{ width: '18%' }} />
                </div>
              </div>
              <div className="validated-severity-row">
                <div className="validated-severity-top">
                  <span>High</span>
                  <strong>28</strong>
                </div>
                <div className="metric-bar metric-bar-thin">
                  <span className="metric-bar-fill is-high" style={{ width: '40%' }} />
                </div>
              </div>
              <div className="validated-severity-row">
                <div className="validated-severity-top">
                  <span>Medium</span>
                  <strong>45</strong>
                </div>
                <div className="metric-bar metric-bar-thin">
                  <span className="metric-bar-fill is-medium" style={{ width: '64%' }} />
                </div>
              </div>
            </div>
          )}
        </article>

        <article className="card disposition-card">
          <div className="card-header">
            <div>
              <h3>Disposition Status</h3>
              <p>Resolution actions taken</p>
            </div>
            <div className="disposition-summary">
              <strong>262</strong>
              <span>+12% vs last 30d</span>
            </div>
          </div>
          <div className="disposition-list">
            {dispositionItems.map((item) => (
              <button key={item.label} className="disposition-row" onClick={() => show(`${item.label}: ${item.percent} ${item.count}`)} type="button">
                <div className="disposition-row-top">
                  <span className="disposition-label">
                    <span className="severity-dot" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                  <span className="disposition-values">
                    <strong>{item.percent}</strong>
                    <span>{item.count}</span>
                  </span>
                </div>
                <div className="metric-bar metric-bar-thin">
                  <span className="metric-bar-fill" style={{ backgroundColor: item.color, width: item.width }} />
                </div>
              </button>
            ))}
          </div>
        </article>

        <article className="card velocity-card">
          <div className="card-header">
            <div>
              <h3>Resolution Velocity</h3>
              <div className="card-legend card-legend-compact">
                <span className="legend-item is-small">
                  <span className="legend-line is-solid" />
                  MTTR (24h)
                </span>
                <span className="legend-item is-small">
                  <span className="legend-line is-dashed" />
                  MTTV (4h)
                </span>
              </div>
            </div>
            <button className="icon-button-subtle" onClick={() => show('More resolution options opened.')} type="button">
              <MoreIcon />
            </button>
          </div>
          <ResolutionVelocityChart />
        </article>
      </section>

      <section className="card cve-card">
        <div className="card-header">
          <h3>Top CVE Recurrence</h3>
          <button className="ghost-link ghost-link-orange" onClick={() => show('Full CVE recurrence list.')} type="button">
            <span>View All</span>
            <ChevronRightIcon />
          </button>
        </div>
        <div className="cve-list">
          {cveItems.map((item) => (
            <button key={item.name} className="cve-row" onClick={() => show(`${item.name} has ${item.instances.toLowerCase()}.`)} type="button">
              <div className="cve-row-top">
                <span className="cve-title-group">
                  <span className="cve-name">{item.name}</span>
                  <span className={`cve-badge cve-badge-${item.tone}`}>{item.severity}</span>
                </span>
                <span className="cve-count">{item.instances}</span>
              </div>
              <div className="metric-bar metric-bar-strong">
                <span className={`metric-bar-fill cve-fill-${item.tone}`} style={{ width: item.width }} />
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
