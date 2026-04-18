import { useState, type SVGProps } from 'react'
import { ChartTooltip, useChartTooltip } from '../lib/chart'
import {
  ActivityIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  DatabaseIcon,
  EmailIcon,
  ExportIcon,
  InfoIcon,
  MoreIcon,
  PentestIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TrendDownIcon,
  TrendUpIcon,
  WarningIcon,
  WorkflowIcon,
  ZoomInIcon,
  ZoomOutIcon,
  ExpandIcon,
} from '../lib/icons'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'

type ControlTab = 'mitre' | 'pci' | 'nist'
type AssetFilter = 'all' | 'critical' | 'compromised' | 'new'

type SeverityCard = {
  label: string
  value: string
  hint: string
  tone: 'critical' | 'high' | 'medium' | 'low'
}

type SurfaceSlice = {
  label: string
  percent: number
  color: string
}

type RemediationStat = {
  label: string
  value: string
  hint: string
  tone: 'open' | 'progress' | 'closed'
}

const severityCards: SeverityCard[] = [
  { label: 'Critical', value: '8', hint: '+2 this week', tone: 'critical' },
  { label: 'High', value: '14', hint: '-3 this week', tone: 'high' },
  { label: 'Medium', value: '42', hint: '+5 this week', tone: 'medium' },
  { label: 'Low', value: '156', hint: '+12 this week', tone: 'low' },
]

const surfaceSlices: SurfaceSlice[] = [
  { label: 'Web Applications', percent: 35, color: '#ef4444' },
  { label: 'APIs', percent: 25, color: '#f97316' },
  { label: 'Cloud Infrastructure', percent: 22, color: '#eab308' },
  { label: 'Endpoints', percent: 18, color: '#22c55e' },
]

const feedItems = [
  {
    id: 'pentest-ecommerce',
    title: 'Pentest Run: E-commerce Production',
    kind: 'Active Pentest',
    status: 'Running • 00:43:21',
    copy: 'Scenario 03 of 08 — probing authenticated checkout flow for privilege escalation.',
    tone: 'running' as const,
    icon: 'pentest' as const,
  },
  {
    id: 'siem-alert',
    title: 'SIEM Alert: Unusual Service Principal',
    kind: 'Signal Correlation',
    status: 'Triaged • 6 min ago',
    copy: 'Hay linked the alert to an open validation run, auto-suppressed 4 duplicate events.',
    tone: 'triaged' as const,
    icon: 'activity' as const,
  },
  {
    id: 'compliance-scan',
    title: 'Compliance Scan: PCI-DSS v4.0',
    kind: 'Scheduled Run',
    status: 'Completed • 22 min ago',
    copy: 'All 247 controls evaluated. 3 exceptions auto-routed to the compliance workspace.',
    tone: 'completed' as const,
    icon: 'shield' as const,
  },
  {
    id: 'genesis-sync',
    title: 'Genesis Sync: Posture Deltas Flushed',
    kind: 'Monitor',
    status: 'Completed • 1h ago',
    copy: '12 new findings surfaced to Active Validation, 2 drift events queued for Approvals.',
    tone: 'completed' as const,
    icon: 'workflow' as const,
  },
]

const threatIntel = [
  { label: 'CVE-2024-3400', detail: 'PAN-OS GlobalProtect — weaponized in the wild', tone: 'critical' as const },
  { label: 'Threat Actor • Midnight Blizzard', detail: 'Targeting Azure tenants with OAuth consent phishing', tone: 'high' as const },
  { label: 'Ransomware • Akira', detail: 'Exploiting Cisco ASA VPN with brute force clusters', tone: 'high' as const },
]

const assistPrompts = [
  'Why did the Critical exposure trend up this week?',
  'Draft a 3-slide executive brief on Pentest Run #412.',
  'What is the next remediation I should approve?',
]

const assetRows = [
  { id: 'prod-checkout', name: 'prod-checkout-api', group: 'APIs', severity: 'Critical', status: 'Compromised', owner: 'payments-core', last: '2m ago' },
  { id: 'edge-gateway', name: 'edge-gateway-01', group: 'Endpoints', severity: 'High', status: 'At Risk', owner: 'platform-ops', last: '11m ago' },
  { id: 'billing-lambda', name: 'billing-pipeline-λ', group: 'Cloud Infrastructure', severity: 'High', status: 'Validated', owner: 'billing-squad', last: '27m ago' },
  { id: 'customer-portal', name: 'customer-portal.web', group: 'Web Applications', severity: 'Medium', status: 'Validated', owner: 'experience-team', last: '1h ago' },
  { id: 'analytics-warehouse', name: 'analytics-warehouse', group: 'Cloud Infrastructure', severity: 'Medium', status: 'Healthy', owner: 'data-platform', last: '2h ago' },
  { id: 'vendor-partner-api', name: 'vendor-partner-api', group: 'APIs', severity: 'Low', status: 'Healthy', owner: 'integrations', last: '3h ago' },
]

const remediationStats: RemediationStat[] = [
  { label: 'Open', value: '14', hint: '5 past SLA', tone: 'open' },
  { label: 'In Progress', value: '5', hint: 'with engineering', tone: 'progress' },
  { label: 'Closed', value: '3', hint: 'last 7 days', tone: 'closed' },
]

const remediationQueue = [
  { id: 'rem-001', title: 'Rotate exposed checkout API key', owner: 'payments-core', due: 'Due in 4h', severity: 'Critical' as const },
  { id: 'rem-002', title: 'Patch GlobalProtect appliances (CVE-2024-3400)', owner: 'platform-ops', due: 'Due in 1d', severity: 'Critical' as const },
  { id: 'rem-003', title: 'Disable legacy SMBv1 share on vendor-portal', owner: 'integrations', due: 'Due in 2d', severity: 'High' as const },
]

const controlMatrix: Record<
  ControlTab,
  Array<{ id: string; label: string; score: string; state: 'pass' | 'fail' | 'pending'; note: string }>
> = {
  mitre: [
    { id: 'epp', label: 'Endpoint Protection', score: '100%', state: 'pass', note: 'All tests passed' },
    { id: 'email', label: 'Email Filtering', score: '75%', state: 'fail', note: '2 Failed Phishing' },
    { id: 'dlp', label: 'Data Loss Prevention', score: '—', state: 'pending', note: 'Pending rerun' },
    { id: 'netseg', label: 'Network Segmentation', score: '92%', state: 'pass', note: 'Validated 1h ago' },
  ],
  pci: [
    { id: 'pci1', label: 'Cardholder Data Scope', score: '100%', state: 'pass', note: 'Validated against PCI 3.4' },
    { id: 'pci2', label: 'Tokenization Coverage', score: '96%', state: 'pass', note: 'Inline with PCI 3.5' },
    { id: 'pci3', label: 'Key Management', score: '78%', state: 'fail', note: 'Rotation overdue' },
    { id: 'pci4', label: 'Audit Logging', score: '—', state: 'pending', note: 'Awaiting evidence' },
  ],
  nist: [
    { id: 'nist1', label: 'Identify (ID)', score: '88%', state: 'pass', note: 'Asset inventory current' },
    { id: 'nist2', label: 'Protect (PR)', score: '81%', state: 'pass', note: 'Zero trust 80% complete' },
    { id: 'nist3', label: 'Detect (DE)', score: '68%', state: 'fail', note: 'SIEM coverage partial' },
    { id: 'nist4', label: 'Respond (RS)', score: '—', state: 'pending', note: 'Tabletop scheduled' },
  ],
}

const severityTone: Record<'Critical' | 'High' | 'Medium' | 'Low', string> = {
  Critical: '#dc2626',
  High: '#ea580c',
  Medium: '#ca8a04',
  Low: '#16a34a',
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const toXY = (a: number) => {
    const rad = ((a - 90) * Math.PI) / 180
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const
  }
  const [sx, sy] = toXY(startAngle)
  const [ex, ey] = toXY(endAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} 1 ${ex} ${ey}`
}

function PieChart({ slices, size = 188, stroke = 28 }: { slices: SurfaceSlice[]; size?: number; stroke?: number }) {
  const { tooltip, showAt, hide, ref } = useChartTooltip()
  const [hovered, setHovered] = useState<number | null>(null)
  const radius = size / 2 - stroke / 2
  const cx = size / 2
  const cy = size / 2

  let cursor = 0
  const arcs = slices.map((slice, i) => {
    const start = (cursor / 100) * 360
    cursor += slice.percent
    const end = (cursor / 100) * 360
    const safeEnd = end - start >= 360 ? start + 359.999 : end
    return { slice, d: describeArc(cx, cy, radius, start, safeEnd), index: i }
  })

  const centerLabel = hovered !== null ? `${slices[hovered].percent}%` : '100%'
  const centerSub = hovered !== null ? slices[hovered].label.slice(0, 14) : 'of surface'

  return (
    <div className="chart-wrap pie-wrap" ref={ref}>
      <svg height={size} width={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Surface breakdown">
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#eef2f7" strokeWidth={stroke} />
        {arcs.map(({ slice, d, index }) => (
          <path
            key={slice.label}
            d={d}
            fill="none"
            stroke={slice.color}
            strokeWidth={hovered === index ? stroke + 4 : stroke}
            strokeLinecap="butt"
            style={{ cursor: 'pointer', transition: 'stroke-width 150ms ease', opacity: hovered === null || hovered === index ? 1 : 0.55 }}
            onMouseEnter={(e) => {
              setHovered(index)
              showAt(e.clientX, e.clientY, (
                <>
                  <strong>{slice.label}</strong>
                  <span>{slice.percent}% of surface</span>
                </>
              ))
            }}
            onMouseMove={(e) => {
              showAt(e.clientX, e.clientY, (
                <>
                  <strong>{slice.label}</strong>
                  <span>{slice.percent}% of surface</span>
                </>
              ))
            }}
            onMouseLeave={() => {
              setHovered(null)
              hide()
            }}
          />
        ))}
        <text x={cx} y={cy - 4} fill="#0f172a" fontSize="22" fontWeight="700" textAnchor="middle">
          {centerLabel}
        </text>
        <text x={cx} y={cy + 16} fill="#64748b" fontSize="11" textAnchor="middle">
          {centerSub}
        </text>
      </svg>
      <ChartTooltip tooltip={tooltip} />
    </div>
  )
}

function PostureGauge(props: SVGProps<SVGSVGElement>) {
  const { tooltip, showAt, hide, ref } = useChartTooltip()
  const [active, setActive] = useState<'score' | 'target' | null>(null)

  return (
    <div className="chart-wrap gauge-wrap" ref={ref}>
      <svg fill="none" viewBox="0 0 200 120" {...props}>
        <path
          d="M18 104a82 82 0 0 1 164 0"
          stroke="#f1f5f9"
          strokeLinecap="round"
          strokeWidth="14"
          style={{ cursor: 'pointer' }}
          onMouseEnter={(e) => {
            setActive('target')
            showAt(e.clientX, e.clientY, (
              <>
                <strong>Target posture</strong>
                <span>850 · benchmark ceiling</span>
              </>
            ))
          }}
          onMouseMove={(e) => showAt(e.clientX, e.clientY, (
            <>
              <strong>Target posture</strong>
              <span>850 · benchmark ceiling</span>
            </>
          ))}
          onMouseLeave={() => {
            setActive(null)
            hide()
          }}
        />
        <path
          d="M18 104a82 82 0 0 1 130-66"
          stroke={active === 'score' ? '#b91c1c' : '#dc2626'}
          strokeLinecap="round"
          strokeWidth="14"
          style={{ cursor: 'pointer' }}
          onMouseEnter={(e) => {
            setActive('score')
            showAt(e.clientX, e.clientY, (
              <>
                <strong>Current posture · 720 / 850</strong>
                <span>Grade: critical · Δ +5.2% (7d)</span>
              </>
            ))
          }}
          onMouseMove={(e) => showAt(e.clientX, e.clientY, (
            <>
              <strong>Current posture · 720 / 850</strong>
              <span>Grade: critical · Δ +5.2% (7d)</span>
            </>
          ))}
          onMouseLeave={() => {
            setActive(null)
            hide()
          }}
        />
        <circle cx="148" cy="38" r="6" fill="#fff" stroke="#dc2626" strokeWidth="3" />
      </svg>
      <ChartTooltip tooltip={tooltip} />
    </div>
  )
}

type GraphNode = {
  id: string
  cx: number
  cy: number
  r: number
  fill: string
  stroke: string
  strokeWidth: number
  textColor: string
  label?: string
  title: string
  detail: string
  risk: string
}

type GraphEdge = {
  from: string
  to: string
  stroke: string
  dash?: string
  width: number
  label: string
  detail: string
}

const graphNodes: GraphNode[] = [
  { id: 'prod', cx: 260, cy: 160, r: 34, fill: '#fee2e2', stroke: '#ef4444', strokeWidth: 3, textColor: '#991b1b', label: 'prod', title: 'prod-checkout · revenue-critical', detail: '8 critical findings · 3 validated chains', risk: 'Critical' },
  { id: 'api', cx: 120, cy: 80, r: 22, fill: '#ffedd5', stroke: '#f97316', strokeWidth: 2.4, textColor: '#9a3412', label: 'api', title: 'api-gateway · public surface', detail: '14 routes · 2 auth gaps', risk: 'High' },
  { id: 'edge', cx: 400, cy: 70, r: 22, fill: '#ffedd5', stroke: '#f97316', strokeWidth: 2.4, textColor: '#9a3412', label: 'edge', title: 'edge-gateway-01 · CDN + WAF', detail: 'Rate-limit spikes detected', risk: 'High' },
  { id: 's3', cx: 90, cy: 210, r: 18, fill: '#f1f5f9', stroke: '#94a3b8', strokeWidth: 1.8, textColor: '#475569', label: 's3', title: 'analytics-exports.s3', detail: 'ACL drift auto-remediated 2x', risk: 'Dependency' },
  { id: 'lb', cx: 430, cy: 250, r: 18, fill: '#f1f5f9', stroke: '#94a3b8', strokeWidth: 1.8, textColor: '#475569', label: 'lb', title: 'alb-public-prod', detail: 'SSL cert rotated 4d ago', risk: 'Dependency' },
  { id: 'db', cx: 270, cy: 280, r: 18, fill: '#f1f5f9', stroke: '#94a3b8', strokeWidth: 1.8, textColor: '#475569', label: 'db', title: 'db-primary · aurora-pg', detail: 'Row-level auth enforced', risk: 'Dependency' },
  { id: 'ext-a', cx: 210, cy: 40, r: 12, fill: '#f1f5f9', stroke: '#94a3b8', strokeWidth: 1.4, textColor: '#475569', title: 'vendor-sso · external IdP', detail: 'SAML cert expires 2026-06-01', risk: 'External' },
  { id: 'ext-b', cx: 470, cy: 120, r: 12, fill: '#f1f5f9', stroke: '#94a3b8', strokeWidth: 1.4, textColor: '#475569', title: 'partner-webhook · tessera.co', detail: 'IP allowlist validated', risk: 'External' },
]

const graphEdges: GraphEdge[] = [
  { from: 'prod', to: 'api', stroke: 'url(#edge-critical)', dash: '5 4', width: 2, label: 'prod → api', detail: 'Validated path · privilege escalation (T1068)' },
  { from: 'prod', to: 'edge', stroke: 'url(#edge-critical)', dash: '5 4', width: 2, label: 'prod → edge', detail: 'Validated path · auth bypass via edge' },
  { from: 'prod', to: 's3', stroke: '#cbd5e1', dash: '4 4', width: 1.6, label: 'prod → s3', detail: 'Reads analytics exports (read-only)' },
  { from: 'prod', to: 'lb', stroke: '#cbd5e1', dash: '4 4', width: 1.6, label: 'prod → lb', detail: 'Load balancer fronting prod' },
  { from: 'prod', to: 'db', stroke: '#cbd5e1', dash: '4 4', width: 1.6, label: 'prod → db', detail: 'Authenticated DB connection' },
  { from: 'api', to: 'ext-a', stroke: '#94a3b8', width: 1.4, label: 'api → vendor-sso', detail: 'SAML federation link' },
  { from: 'edge', to: 'ext-b', stroke: '#94a3b8', width: 1.4, label: 'edge → partner-webhook', detail: 'Outbound webhook on checkout' },
]

function AttackSurfaceGraph() {
  const { tooltip, showAt, hide, ref } = useChartTooltip()
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [hoveredEdge, setHoveredEdge] = useState<number | null>(null)
  const nodeById = (id: string) => graphNodes.find((n) => n.id === id)!

  return (
    <div className="chart-wrap graph-wrap" ref={ref}>
      <svg aria-label="Attack surface graph" className="attack-surface-svg" viewBox="0 0 520 320" role="img">
        <defs>
          <linearGradient id="edge-critical" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>

        {graphEdges.map((edge, i) => {
          const a = nodeById(edge.from)
          const b = nodeById(edge.to)
          const isHovered = hoveredEdge === i
          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path
                d={`M${a.cx} ${a.cy} L${b.cx} ${b.cy}`}
                stroke={edge.stroke}
                strokeDasharray={edge.dash}
                strokeWidth={isHovered ? edge.width + 1.6 : edge.width}
                fill="none"
                style={{ transition: 'stroke-width 150ms ease' }}
              />
              <path
                d={`M${a.cx} ${a.cy} L${b.cx} ${b.cy}`}
                stroke="transparent"
                strokeWidth={12}
                fill="none"
                style={{ cursor: 'pointer' }}
                onMouseEnter={(e) => {
                  setHoveredEdge(i)
                  showAt(e.clientX, e.clientY, (
                    <>
                      <strong>{edge.label}</strong>
                      <span>{edge.detail}</span>
                    </>
                  ))
                }}
                onMouseMove={(e) => showAt(e.clientX, e.clientY, (
                  <>
                    <strong>{edge.label}</strong>
                    <span>{edge.detail}</span>
                  </>
                ))}
                onMouseLeave={() => {
                  setHoveredEdge(null)
                  hide()
                }}
              />
            </g>
          )
        })}

        {graphNodes.map((node) => {
          const isHovered = hoveredNode === node.id
          const fontSize = node.r >= 30 ? 13 : node.r >= 20 ? 11 : 10
          const fontWeight = node.r >= 30 ? 700 : 400
          return (
            <g
              key={node.id}
              style={{ cursor: 'pointer' }}
              onMouseEnter={(e) => {
                setHoveredNode(node.id)
                showAt(e.clientX, e.clientY, (
                  <>
                    <strong>{node.title}</strong>
                    <span>{node.detail}</span>
                    <span className="chart-tooltip-tag">{node.risk}</span>
                  </>
                ))
              }}
              onMouseMove={(e) => showAt(e.clientX, e.clientY, (
                <>
                  <strong>{node.title}</strong>
                  <span>{node.detail}</span>
                  <span className="chart-tooltip-tag">{node.risk}</span>
                </>
              ))}
              onMouseLeave={() => {
                setHoveredNode(null)
                hide()
              }}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r={isHovered ? node.r + 3 : node.r}
                fill={node.fill}
                stroke={node.stroke}
                strokeWidth={isHovered ? node.strokeWidth + 1 : node.strokeWidth}
                style={{ transition: 'r 150ms ease, stroke-width 150ms ease' }}
              />
              {node.label ? (
                <text
                  x={node.cx}
                  y={node.cy + (node.r >= 30 ? 4 : node.r >= 20 ? 4 : 4)}
                  textAnchor="middle"
                  fontSize={fontSize}
                  fontWeight={fontWeight}
                  fill={node.textColor}
                  pointerEvents="none"
                >
                  {node.label}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
      <ChartTooltip tooltip={tooltip} />
    </div>
  )
}

export function Home() {
  const { navigate } = useRouter()
  const { show } = useToast()
  const [controlTab, setControlTab] = useState<ControlTab>('mitre')
  const [assetFilter, setAssetFilter] = useState<AssetFilter>('all')
  const [assistInput, setAssistInput] = useState('')

  const filteredAssets = assetRows.filter((asset) => {
    if (assetFilter === 'all') return true
    if (assetFilter === 'critical') return asset.severity === 'Critical'
    if (assetFilter === 'compromised') return asset.status === 'Compromised' || asset.status === 'At Risk'
    if (assetFilter === 'new') return asset.last.includes('m ago')
    return true
  })

  const submitAssist = () => {
    const query = assistInput.trim() || 'Summarize the Home dashboard for me.'
    setAssistInput('')
    navigate('/decide/hay-ai')
    show(`Hay AI: ${query}`)
  }

  return (
    <main className="home-dashboard">
      <header className="home-hero">
        <div className="home-hero-copy">
          <div className="home-hero-eyebrow">
            <span className="home-hero-dot" />
            <span>AI-Native · Genesis Engine</span>
          </div>
          <h1>Autonomous Risk Intelligence</h1>
          <p>Hay AI continuously reasons across exposure, validation, remediation, and controls — surfacing the decisions that matter before they hit your inbox.</p>
          <div className="home-hero-ai-chips">
            <span className="hero-ai-chip"><SparklesIcon /><span>Live reasoning · 342 signals/min</span></span>
            <span className="hero-ai-chip"><SparklesIcon /><span>Confidence 94%</span></span>
            <span className="hero-ai-chip"><SparklesIcon /><span>Auto-mitigated 128 paths</span></span>
          </div>
        </div>
        <div className="home-hero-actions">
          <button className="hero-pill" onClick={() => show('Live window set to the last 24 hours.')} type="button">
            <ClockIcon />
            <span>Last 24 hours</span>
          </button>
          <button className="hero-pill is-ghost" onClick={() => navigate('/exposure/summary')} type="button">
            <span>Open Exposure Summary</span>
            <ChevronRightIcon />
          </button>
          <button className="hero-primary" onClick={() => show('Executive report export queued.')} type="button">
            <ExportIcon />
            <span>Export Report</span>
          </button>
        </div>
      </header>

      <section className="home-row home-row-top">
        <article className="home-card posture-card">
          <div className="home-card-head">
            <div>
              <h3>Overall Exposure Posture</h3>
              <p>Aggregated across Genesis + Codefabrics</p>
            </div>
            <span className="posture-tag is-critical">Critical</span>
          </div>
          <div className="posture-body">
            <div className="posture-gauge-wrap">
              <PostureGauge className="posture-gauge" />
              <div className="posture-gauge-center">
                <strong>720</strong>
                <span>/ 850</span>
              </div>
            </div>
            <div className="posture-stats">
              <div className="posture-stat">
                <span className="posture-stat-label">Δ 7 days</span>
                <strong className="is-danger">
                  <TrendUpIcon />
                  +5.2%
                </strong>
              </div>
              <div className="posture-stat">
                <span className="posture-stat-label">Active paths</span>
                <strong className="is-warning">3 critical</strong>
              </div>
              <div className="posture-stat">
                <span className="posture-stat-label">Next review</span>
                <strong>Today 18:00</strong>
              </div>
            </div>
          </div>
          <div className="home-card-foot">
            <button className="link-button" onClick={() => navigate('/exposure/summary')} type="button">
              <span>Open full Exposure Summary</span>
              <ChevronRightIcon />
            </button>
          </div>
        </article>

        <article className="home-card findings-card">
          <div className="home-card-head">
            <div>
              <h3>Validated Findings</h3>
              <p>By severity • last 7 days</p>
            </div>
            <button className="icon-button-subtle" onClick={() => show('Filter panel opened.')} type="button" aria-label="Filter">
              <MoreIcon />
            </button>
          </div>
          <div className="severity-grid">
            {severityCards.map((card) => (
              <button
                key={card.label}
                className={`severity-cell is-${card.tone}`}
                onClick={() => {
                  navigate('/validations/findings')
                  show(`${card.label} findings opened.`)
                }}
                type="button"
              >
                <span className="severity-cell-label">{card.label}</span>
                <strong>{card.value}</strong>
                <span className="severity-cell-hint">{card.hint}</span>
              </button>
            ))}
          </div>
          <div className="home-card-foot">
            <span className="muted">220 total validated • 18 revalidated today</span>
            <button className="link-button" onClick={() => navigate('/validations/findings')} type="button">
              <span>See all findings</span>
              <ChevronRightIcon />
            </button>
          </div>
        </article>

        <article className="home-card surface-card">
          <div className="home-card-head">
            <div>
              <h3>Surface Breakdown</h3>
              <p>Distribution by validated attack surface</p>
            </div>
          </div>
          <div className="surface-body">
            <PieChart slices={surfaceSlices} />
            <ul className="surface-legend">
              {surfaceSlices.map((slice) => (
                <li key={slice.label}>
                  <button
                    className="surface-legend-row"
                    onClick={() => show(`${slice.label}: ${slice.percent}% of surface`)}
                    type="button"
                  >
                    <span className="surface-legend-dot" style={{ backgroundColor: slice.color }} />
                    <span className="surface-legend-label">{slice.label}</span>
                    <strong>{slice.percent}%</strong>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      <section className="home-row home-row-feed">
        <article className="home-card feed-card">
          <div className="home-card-head">
            <div>
              <h3>Live Security Validation Feed</h3>
              <p>Streaming from Genesis + Codefabrics</p>
            </div>
            <button className="link-button" onClick={() => navigate('/validations/runs')} type="button">
              <span>All runs</span>
              <ChevronRightIcon />
            </button>
          </div>
          <ul className="feed-list">
            {feedItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`feed-item is-${item.tone}`}
                  onClick={() => {
                    navigate('/validations/runs')
                    show(`${item.title} opened.`)
                  }}
                  type="button"
                >
                  <span className="feed-icon">
                    {item.icon === 'pentest' ? <PentestIcon /> : null}
                    {item.icon === 'activity' ? <ActivityIcon /> : null}
                    {item.icon === 'shield' ? <ShieldCheckIcon /> : null}
                    {item.icon === 'workflow' ? <WorkflowIcon /> : null}
                  </span>
                  <span className="feed-main">
                    <span className="feed-meta">
                      <span className={`feed-kind tone-${item.tone}`}>{item.kind}</span>
                      <span className="feed-status">{item.status}</span>
                    </span>
                    <strong className="feed-title">{item.title}</strong>
                    <span className="feed-copy">{item.copy}</span>
                  </span>
                  <ChevronRightIcon className="feed-chevron" />
                </button>
              </li>
            ))}
          </ul>
        </article>

        <div className="home-side-stack">
          <article className="home-card threat-card">
            <div className="home-card-head">
              <div>
                <h3>External Threat Context</h3>
                <p>Codefabrics signal intel</p>
              </div>
              <button className="icon-button-subtle" onClick={() => show('Threat feed options opened.')} type="button" aria-label="More">
                <MoreIcon />
              </button>
            </div>
            <ul className="threat-list">
              {threatIntel.map((item) => (
                <li key={item.label}>
                  <button className={`threat-row is-${item.tone}`} onClick={() => navigate('/detect/signals')} type="button">
                    <WarningIcon className="threat-icon" />
                    <span className="threat-copy">
                      <strong>{item.label}</strong>
                      <span>{item.detail}</span>
                    </span>
                    <ChevronRightIcon className="threat-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </article>

          <article className="home-card assist-card">
            <div className="assist-card-head">
              <span className="assist-card-badge">
                <SparklesIcon />
              </span>
              <div>
                <strong>Hay AI</strong>
                <span>Ask anything about this workspace</span>
              </div>
            </div>
            <div className="assist-prompt-list">
              {assistPrompts.map((prompt) => (
                <button
                  key={prompt}
                  className="assist-prompt"
                  onClick={() => {
                    navigate('/decide/hay-ai')
                    show(`Hay AI: ${prompt}`)
                  }}
                  type="button"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <form
              className="assist-form"
              onSubmit={(event) => {
                event.preventDefault()
                submitAssist()
              }}
            >
              <input
                aria-label="Ask Hay AI"
                onChange={(event) => setAssistInput(event.target.value)}
                placeholder="Type your question..."
                value={assistInput}
              />
              <button type="submit" aria-label="Send">
                <ChevronRightIcon />
              </button>
            </form>
          </article>
        </div>
      </section>

      <section className="home-row home-row-inventory">
        <article className="home-card inventory-card">
          <div className="home-card-head">
            <div>
              <h3>Asset Inventory</h3>
              <p>
                <strong>1,248</strong> assets monitored •
                <span className="inventory-hint">
                  <TrendUpIcon />
                  12 new
                </span>
              </p>
            </div>
            <div className="inventory-tabs">
              {(['all', 'critical', 'compromised', 'new'] as AssetFilter[]).map((key) => (
                <button
                  key={key}
                  className={`inventory-tab ${assetFilter === key ? 'is-active' : ''}`}
                  onClick={() => setAssetFilter(key)}
                  type="button"
                >
                  {key === 'all' ? 'All' : key === 'critical' ? 'Critical' : key === 'compromised' ? 'At Risk' : 'New'}
                </button>
              ))}
            </div>
          </div>
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Group</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Owner</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map((asset) => (
                  <tr
                    key={asset.id}
                    onClick={() => {
                      navigate('/detect/inventory')
                      show(`${asset.name} opened.`)
                    }}
                  >
                    <td>
                      <span className="asset-cell">
                        <DatabaseIcon />
                        <span>{asset.name}</span>
                      </span>
                    </td>
                    <td>{asset.group}</td>
                    <td>
                      <span className="severity-badge" style={{ color: severityTone[asset.severity as keyof typeof severityTone] }}>
                        {asset.severity}
                      </span>
                    </td>
                    <td>
                      <span className={`status-chip status-${asset.status.replace(/\s/g, '-').toLowerCase()}`}>{asset.status}</span>
                    </td>
                    <td>{asset.owner}</td>
                    <td>{asset.last}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAssets.length === 0 ? <p className="inventory-empty">No assets match this filter.</p> : null}
          </div>
          <div className="home-card-foot">
            <button className="link-button" onClick={() => navigate('/detect/inventory')} type="button">
              <span>Open Asset Inventory</span>
              <ChevronRightIcon />
            </button>
          </div>
        </article>

        <article className="home-card graph-card">
          <div className="home-card-head">
            <div>
              <h3>Attack Surface Graph</h3>
              <p>Validated exploit paths to revenue-critical services</p>
            </div>
            <div className="graph-tools">
              <button className="icon-button-subtle" onClick={() => show('Zoomed in on the attack surface graph.')} aria-label="Zoom in" type="button">
                <ZoomInIcon />
              </button>
              <button className="icon-button-subtle" onClick={() => show('Zoomed out of the attack surface graph.')} aria-label="Zoom out" type="button">
                <ZoomOutIcon />
              </button>
              <button className="icon-button-subtle" onClick={() => show('Graph expanded to full screen.')} aria-label="Expand" type="button">
                <ExpandIcon />
              </button>
            </div>
          </div>
          <div className="graph-body">
            <AttackSurfaceGraph />
            <ul className="graph-legend">
              <li>
                <span className="graph-legend-swatch is-critical" />
                Validated Vulnerable
              </li>
              <li>
                <span className="graph-legend-swatch is-asset" />
                Asset / Service
              </li>
              <li>
                <span className="graph-legend-swatch is-path" />
                Attack Path
              </li>
              <li>
                <span className="graph-legend-swatch is-dependency" />
                Dependency
              </li>
            </ul>
          </div>
        </article>
      </section>

      <section className="home-row home-row-bottom">
        <article className="home-card remediation-card">
          <div className="home-card-head">
            <div>
              <h3>Remediation Status</h3>
              <p>Decisions • approvals • active work</p>
            </div>
            <button className="link-button" onClick={() => navigate('/decide/remediation')} type="button">
              <span>All remediations</span>
              <ChevronRightIcon />
            </button>
          </div>
          <div className="remediation-stats">
            {remediationStats.map((stat) => (
              <button
                key={stat.label}
                className={`remediation-stat is-${stat.tone}`}
                onClick={() => {
                  navigate('/decide/remediation')
                  show(`${stat.label} remediations opened.`)
                }}
                type="button"
              >
                <span className="remediation-stat-label">{stat.label}</span>
                <strong>{stat.value}</strong>
                <span className="remediation-stat-hint">{stat.hint}</span>
              </button>
            ))}
          </div>
          <div className="remediation-queue">
            <div className="remediation-queue-head">
              <strong>Top queue</strong>
              <button
                className="pill-button"
                onClick={() => {
                  navigate('/decide/approvals')
                  show('Approvals opened.')
                }}
                type="button"
              >
                <PlusIcon />
                <span>New approval</span>
              </button>
            </div>
            <ul>
              {remediationQueue.map((item) => (
                <li key={item.id}>
                  <button
                    className="remediation-row"
                    onClick={() => {
                      navigate('/decide/remediation')
                      show(`${item.title} opened.`)
                    }}
                    type="button"
                  >
                    <span className={`severity-tag is-${item.severity.toLowerCase()}`}>{item.severity}</span>
                    <span className="remediation-main">
                      <strong>{item.title}</strong>
                      <span>{item.owner} • {item.due}</span>
                    </span>
                    <ChevronRightIcon className="remediation-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="home-card control-card">
          <div className="home-card-head">
            <div>
              <h3>Control Validation Coverage</h3>
              <p>Framework-aware control health</p>
            </div>
            <div className="control-tabs">
              {(['mitre', 'pci', 'nist'] as ControlTab[]).map((tab) => (
                <button
                  key={tab}
                  className={`control-tab ${controlTab === tab ? 'is-active' : ''}`}
                  onClick={() => setControlTab(tab)}
                  type="button"
                >
                  {tab === 'mitre' ? 'MITRE D3FEND' : tab === 'pci' ? 'PCI DSS' : 'NIST CSF'}
                </button>
              ))}
            </div>
          </div>
          <ul className="control-list">
            {controlMatrix[controlTab].map((control) => (
              <li key={control.id}>
                <button
                  className={`control-row state-${control.state}`}
                  onClick={() => show(`${control.label}: ${control.note}`)}
                  type="button"
                >
                  <span className="control-row-main">
                    <span className="control-icon">
                      {control.id === 'email' ? <EmailIcon /> : null}
                      {control.id === 'epp' ? <ShieldCheckIcon /> : null}
                      {control.id === 'dlp' ? <DatabaseIcon /> : null}
                      {control.id === 'netseg' ? <WorkflowIcon /> : null}
                      {control.id.startsWith('pci') ? <ShieldCheckIcon /> : null}
                      {control.id.startsWith('nist') ? <ShieldCheckIcon /> : null}
                    </span>
                    <span className="control-copy">
                      <strong>{control.label}</strong>
                      <span>{control.note}</span>
                    </span>
                  </span>
                  <span className="control-score">
                    <strong>{control.score}</strong>
                    <span className={`control-state-badge state-${control.state}`}>
                      {control.state === 'pass' ? (
                        <>
                          <CheckIcon />
                          <span>Pass</span>
                        </>
                      ) : control.state === 'fail' ? (
                        <>
                          <TrendDownIcon />
                          <span>Fail</span>
                        </>
                      ) : (
                        <>
                          <ClockIcon />
                          <span>Pending</span>
                        </>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="home-card-foot">
            <button
              className="link-button"
              onClick={() => {
                navigate('/codefabrics/policies')
                show('Policy library opened.')
              }}
              type="button"
            >
              <InfoIcon />
              <span>Tune control mapping</span>
            </button>
          </div>
        </article>
      </section>
    </main>
  )
}
