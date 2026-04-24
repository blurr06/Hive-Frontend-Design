import { useMemo, useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useToast } from '../lib/toast'
import {
  ActivityIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ExportIcon,
  FilterIcon,
  MoreIcon,
  RunIcon,
  SearchIcon,
  ShieldTickIcon,
  SparklesIcon,
  WarningIcon,
} from '../lib/icons'

type CoverageTab = 'type' | 'environment'
type DiscoveryTab = 'all' | 'manual' | 'scheduled' | 'cicd'
type IntegrationCategory = 'application' | 'ticketing'
type DiscoveryTone = 'green' | 'amber' | 'red'
type CoverageTone = 'good' | 'warn' | 'risk'
type VendorTone = 'indigo' | 'violet' | 'orange' | 'emerald' | 'blue' | 'slate' | 'rose' | 'red'

type CoverageRow = {
  id: string
  label: string
  subtitle: string
  total: string
  covered: string
  uncovered: string
  coverage: number
  note?: string
  icon: 'web' | 'cloud' | 'api' | 'iot' | 'env'
}

type DiscoveryRow = {
  id: string
  trigger: string
  triggerTone: 'blue' | 'purple' | 'red'
  status: string
  statusTone: DiscoveryTone
  assets: string
  findings: string
  start: string
  meta: string
}

type ManualDiscoveryRow = {
  id: string
  owner: string
  initials: string
  tone: 'blue' | 'orange'
  status: string
  statusTone: DiscoveryTone
  assets: string
  findings: string
  start: string
  meta: string
}

type DiscoveryConfig = {
  summary:
    | {
        kind: 'all'
        totalLabel: string
        totalValue: string
        distributionValue: string
        distribution: Array<{ label: string; value: string; tone: 'orange' | 'blue' | 'sky' }>
        runtimeValue: string
      }
    | {
        kind: 'focused'
        cards: Array<{ label: string; value: string; helper?: string; accent?: string }>
      }
  rows: DiscoveryRow[] | ManualDiscoveryRow[]
  footer: string
}

type IntegrationCard = {
  id: string
  name: string
  tag: string
  description: string
  rating: string
  reviews: string
  action: 'Details' | 'Configure'
  logo: string
  logoTone: VendorTone
  menu?: boolean
}

type IngestRow = {
  id: string
  scanner: string
  region: string
  runId: string
  date: string
  time: string
  records: string
  status: 'Success' | 'Partial' | 'Failed'
  actionLabel: string
  tone: 'green' | 'amber' | 'red'
  scannerTone: VendorTone
}

const coverageRows: Record<CoverageTab, CoverageRow[]> = {
  type: [
    { id: 'web', label: 'Web', subtitle: 'Web, Mobile, & Internal Apps', total: '450', covered: '414', uncovered: '36', coverage: 92, icon: 'web' },
    { id: 'cloud', label: 'Cloud', subtitle: 'AWS, Azure, GCP instances', total: '8,500', covered: '8,330', uncovered: '170', coverage: 98, icon: 'cloud' },
    {
      id: 'apis',
      label: 'APIs',
      subtitle: 'Public & Private Endpoints',
      total: '1,200',
      covered: '780',
      uncovered: '420',
      coverage: 65,
      note: 'Below threshold (80%)',
      icon: 'api',
    },
    { id: 'iot', label: 'IoTs', subtitle: 'Workstations & Servers', total: '4,055', covered: '3,041', uncovered: '1,014', coverage: 75, icon: 'iot' },
  ],
  environment: [
    { id: 'prod', label: 'Production', subtitle: 'Mission critical systems', total: '450', covered: '414', uncovered: '36', coverage: 92, icon: 'env' },
    { id: 'stage', label: 'Staging', subtitle: 'Pre-production validation', total: '8,500', covered: '8,330', uncovered: '170', coverage: 98, icon: 'env' },
    {
      id: 'dev',
      label: 'Development',
      subtitle: 'Sandbox & labs',
      total: '1,200',
      covered: '780',
      uncovered: '420',
      coverage: 65,
      note: 'Low visibility zone',
      icon: 'env',
    },
    { id: 'cat', label: 'CAT', subtitle: 'External integrated services', total: '4,055', covered: '3,041', uncovered: '1,014', coverage: 75, icon: 'env' },
  ],
}

const discoveryConfigs: Record<DiscoveryTab, DiscoveryConfig> = {
  all: {
    summary: {
      kind: 'all',
      totalLabel: 'TOTAL RUNS (30D)',
      totalValue: '1,284',
      distributionValue: '45%',
      distribution: [
        { label: 'Schedule', value: '0%', tone: 'orange' },
        { label: 'CI/CD', value: '40%', tone: 'blue' },
        { label: 'Manual', value: '15%', tone: 'sky' },
      ],
      runtimeValue: '14m 22s',
    },
    rows: [
      {
        id: 'DSC_01H89XZ',
        trigger: 'CI/CD Triggered',
        triggerTone: 'blue',
        status: 'Completed',
        statusTone: 'green',
        assets: '142',
        findings: '12',
        start: 'Oct 24, 14:00',
        meta: '08m 12s',
      },
      {
        id: 'DSC_01H89XY',
        trigger: 'Scheduled',
        triggerTone: 'purple',
        status: 'In Progress',
        statusTone: 'amber',
        assets: 'Scanning...',
        findings: '0 identified',
        start: 'Oct 24, 14:32',
        meta: 'Running (4m)',
      },
      {
        id: 'DSC_01H89XW',
        trigger: 'Manual',
        triggerTone: 'red',
        status: 'Failed',
        statusTone: 'red',
        assets: '0',
        findings: '0',
        start: 'Oct 24, 12:15',
        meta: 'Auth Error (1m)',
      },
      {
        id: 'DSC_01H88AA',
        trigger: 'Scheduled',
        triggerTone: 'purple',
        status: 'Completed',
        statusTone: 'green',
        assets: '2,410',
        findings: '84',
        start: 'Oct 23, 00:01',
        meta: '45m 20s',
      },
    ],
    footer: 'Showing 1-4 of 1,284 results',
  },
  manual: {
    summary: {
      kind: 'focused',
      cards: [
        { label: 'TOTAL MANUAL RUNS (30D)', value: '142', helper: '+12% vs last month', accent: 'green' },
        { label: 'AVG. SCAN DURATION', value: '12m 45s', helper: 'avg. time / run' },
        { label: 'FINDINGS RATE PER MANUAL RUN', value: '8.4', helper: 'avg. findings / run' },
      ],
    },
    rows: [
      {
        id: 'MAN_01H99AB',
        owner: 'Admin Smith',
        initials: 'AS',
        tone: 'blue',
        status: 'Completed',
        statusTone: 'green',
        assets: '342',
        findings: '28',
        start: 'Today, 09:12 AM',
        meta: 'Duration: 12m 04s',
      },
      {
        id: 'MAN_01H99ZA',
        owner: 'Jane Doe',
        initials: 'JD',
        tone: 'orange',
        status: 'Running',
        statusTone: 'amber',
        assets: 'Discovering...',
        findings: 'Calculating...',
        start: 'Today, 10:45 AM',
        meta: 'Active: 04m 12s',
      },
      {
        id: 'MAN_01H88XY',
        owner: 'Admin Smith',
        initials: 'AS',
        tone: 'blue',
        status: 'Failed',
        statusTone: 'red',
        assets: '0',
        findings: '0',
        start: 'Yesterday, 04:20 PM',
        meta: 'Timeout Error',
      },
    ],
    footer: 'Showing 1-10 of 142 manual runs',
  },
  scheduled: {
    summary: {
      kind: 'focused',
      cards: [
        { label: 'TOTAL SCHEDULED RUNS (30D)', value: '511', helper: '+6% vs last month', accent: 'green' },
        { label: 'SUCCESS RATE', value: '94%', helper: 'completed on time' },
        { label: 'AVG. QUEUE DELAY', value: '1m 18s', helper: 'before scan start' },
      ],
    },
    rows: [
      {
        id: 'SCH_01H90NF',
        owner: 'Daily baseline',
        initials: 'DB',
        tone: 'blue',
        status: 'Completed',
        statusTone: 'green',
        assets: '1,248',
        findings: '11',
        start: 'Today, 06:00 AM',
        meta: 'Duration: 18m 44s',
      },
      {
        id: 'SCH_01H90NA',
        owner: 'Prod overnight',
        initials: 'PO',
        tone: 'orange',
        status: 'Running',
        statusTone: 'amber',
        assets: 'Scanning...',
        findings: 'Calculating...',
        start: 'Today, 11:00 AM',
        meta: 'Active: 03m 18s',
      },
      {
        id: 'SCH_01H8YV7',
        owner: 'Weekly cloud',
        initials: 'WC',
        tone: 'blue',
        status: 'Failed',
        statusTone: 'red',
        assets: '0',
        findings: '0',
        start: 'Yesterday, 01:00 AM',
        meta: 'Credential Error',
      },
    ],
    footer: 'Showing 1-10 of 511 scheduled runs',
  },
  cicd: {
    summary: {
      kind: 'focused',
      cards: [
        { label: 'CI/CD TRIGGERED RUNS (30D)', value: '631', helper: '+18% vs last month', accent: 'green' },
        { label: 'REPO COVERAGE', value: '82%', helper: 'connected protected repos' },
        { label: 'AVG. PIPELINE IMPACT', value: '2m 06s', helper: 'added stage duration' },
      ],
    },
    rows: [
      {
        id: 'CID_01H91QF',
        owner: 'deploy-main / checkout',
        initials: 'CI',
        tone: 'blue',
        status: 'Completed',
        statusTone: 'green',
        assets: '142',
        findings: '5',
        start: 'Today, 08:41 AM',
        meta: 'Duration: 02m 31s',
      },
      {
        id: 'CID_01H91PZ',
        owner: 'release-prod / identity',
        initials: 'CI',
        tone: 'orange',
        status: 'Running',
        statusTone: 'amber',
        assets: 'Discovering...',
        findings: 'Calculating...',
        start: 'Today, 11:16 AM',
        meta: 'Active: 01m 08s',
      },
      {
        id: 'CID_01H91KH',
        owner: 'security-gate / payments',
        initials: 'CI',
        tone: 'blue',
        status: 'Failed',
        statusTone: 'red',
        assets: '0',
        findings: '0',
        start: 'Yesterday, 07:25 PM',
        meta: 'Runner Unavailable',
      },
    ],
    footer: 'Showing 1-10 of 631 CI/CD runs',
  },
}

const integrations: Record<IntegrationCategory, IntegrationCard[]> = {
  application: [
    {
      id: 'snyk',
      name: 'Snyk',
      tag: 'SCA / SAST',
      description: 'Import SCA and SAST vulnerabilities into Hive for centralized remediation.',
      rating: '4.8',
      reviews: '240 reviews',
      action: 'Details',
      logo: 'S',
      logoTone: 'indigo',
      menu: true,
    },
    {
      id: 'veracode',
      name: 'Veracode',
      tag: 'Enterprise',
      description: 'Unified DAST and SAST ingestion for large-scale enterprise environments.',
      rating: '4.6',
      reviews: '180 reviews',
      action: 'Details',
      logo: 'V',
      logoTone: 'blue',
      menu: true,
    },
    {
      id: 'checkmarx',
      name: 'Checkmarx',
      tag: 'SAST',
      description: 'Static analysis security testing with automatic code mapping in Hive.',
      rating: '4.5',
      reviews: '150 reviews',
      action: 'Details',
      logo: 'CX',
      logoTone: 'violet',
      menu: true,
    },
    {
      id: 'blackduck',
      name: 'Black Duck',
      tag: 'SCA',
      description: 'Enterprise Software Composition Analysis to track open source risk.',
      rating: '4.7',
      reviews: '210 reviews',
      action: 'Configure',
      logo: 'BD',
      logoTone: 'slate',
    },
    {
      id: 'wiz',
      name: 'Wiz',
      tag: 'CSPM',
      description: 'Connect Wiz CSPM to centralize cloud infrastructure vulnerabilities.',
      rating: '4.9',
      reviews: '400 reviews',
      action: 'Configure',
      logo: 'W',
      logoTone: 'blue',
    },
    {
      id: 'sonarqube',
      name: 'SonarQube',
      tag: 'Code Quality',
      description: 'Sync code quality and security bugs directly into your asset dashboard.',
      rating: '4.8',
      reviews: '320 reviews',
      action: 'Configure',
      logo: 'SQ',
      logoTone: 'emerald',
    },
    {
      id: 'lacework',
      name: 'Lacework',
      tag: 'CSPM',
      description: 'Cloud-native application security and compliance tracking.',
      rating: '4.7',
      reviews: '190 reviews',
      action: 'Configure',
      logo: 'LW',
      logoTone: 'orange',
    },
    {
      id: 'arnica',
      name: 'Arnica',
      tag: 'CI/CD',
      description: 'Automate remediation within your developer workflow and CI/CD...',
      rating: '4.9',
      reviews: '95 reviews',
      action: 'Configure',
      logo: 'AR',
      logoTone: 'emerald',
    },
  ],
  ticketing: [
    {
      id: 'jira',
      name: 'Jira',
      tag: '',
      description: 'Add SCA and SAST issues to Hive for quick fixes.',
      rating: '4.8',
      reviews: '240 reviews',
      action: 'Details',
      logo: 'J',
      logoTone: 'blue',
      menu: true,
    },
    {
      id: 'servicenow',
      name: 'ServiceNow',
      tag: '',
      description: 'Connects real-time vulnerability data to streamline incident management.',
      rating: '4.6',
      reviews: '180 reviews',
      action: 'Details',
      logo: 'SN',
      logoTone: 'emerald',
      menu: true,
    },
    {
      id: 'slack',
      name: 'Slack',
      tag: '',
      description: 'Using automated code mapping for static security testing in Hive.',
      rating: '4.5',
      reviews: '150 reviews',
      action: 'Details',
      logo: 'SL',
      logoTone: 'violet',
      menu: true,
    },
    {
      id: 'teams',
      name: 'Microsoft Teams',
      tag: '',
      description: 'Teams helps manage risks with open source components.',
      rating: '4.7',
      reviews: '210 reviews',
      action: 'Details',
      logo: 'T',
      logoTone: 'indigo',
      menu: true,
    },
    {
      id: 'monday',
      name: 'Monday.com',
      tag: '',
      description: 'Manage vulnerabilities in your cloud infrastructure on monday.com.',
      rating: '4.9',
      reviews: '400 reviews',
      action: 'Configure',
      logo: 'M',
      logoTone: 'rose',
    },
  ],
}

const ingestRows: IngestRow[] = [
  {
    id: 'ingest-1',
    scanner: 'AWS Inspector',
    region: 'us-east-1',
    runId: 'run_83920',
    date: 'Oct 24, 2023',
    time: '10:42 AM',
    records: '1,240',
    status: 'Success',
    actionLabel: 'Details',
    tone: 'green',
    scannerTone: 'slate',
  },
  {
    id: 'ingest-2',
    scanner: 'Tenable.io',
    region: 'Agent Group A',
    runId: 'run_83919',
    date: 'Oct 24, 2023',
    time: '09:15 AM',
    records: '850',
    status: 'Partial',
    actionLabel: 'Details',
    tone: 'amber',
    scannerTone: 'violet',
  },
  {
    id: 'ingest-3',
    scanner: 'Qualys VM',
    region: 'External Network',
    runId: 'run_83918',
    date: 'Oct 23, 2023',
    time: '04:00 PM',
    records: '0',
    status: 'Failed',
    actionLabel: 'Details',
    tone: 'red',
    scannerTone: 'red',
  },
  {
    id: 'ingest-4',
    scanner: 'AWS Inspector',
    region: 'us-west-2',
    runId: 'run_83917',
    date: 'Oct 23, 2023',
    time: '02:30 PM',
    records: '3,105',
    status: 'Success',
    actionLabel: 'Details',
    tone: 'green',
    scannerTone: 'slate',
  },
  {
    id: 'ingest-5',
    scanner: 'CrowdStrike Falcon',
    region: 'Global',
    runId: 'run_83916',
    date: 'Oct 23, 2023',
    time: '01:15 PM',
    records: '422',
    status: 'Success',
    actionLabel: 'Details',
    tone: 'green',
    scannerTone: 'red',
  },
]

function CoverageTrack({ value }: { value: number }) {
  const tone: CoverageTone = value >= 80 ? 'good' : value >= 70 ? 'warn' : 'risk'
  return (
    <div className="detect-coverage-track-wrap">
      <div className="detect-coverage-track">
        <span className={`detect-coverage-fill is-${tone}`} style={{ width: `${value}%` }} />
      </div>
      <strong>{value}%</strong>
    </div>
  )
}

function DetectAction({
  tone = 'ghost',
  icon,
  children,
  onClick,
}: {
  tone?: 'ghost' | 'primary'
  icon?: JSX.Element
  children: string
  onClick: () => void
}) {
  return (
    <button type="button" className={`detect-action is-${tone}`} onClick={onClick}>
      {icon}
      <span>{children}</span>
    </button>
  )
}

function DetectSearch({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}) {
  return (
    <label className={`detect-search${className ? ` ${className}` : ''}`}>
      <SearchIcon />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}

function DetectTabBar({
  value,
  tabs,
  onChange,
}: {
  value: string
  tabs: Array<{ key: string; label: string }>
  onChange: (value: string) => void
}) {
  return (
    <div className="detect-tabbar" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`detect-tab ${value === tab.key ? 'is-active' : ''}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

function CoverageLead({ icon }: { icon: CoverageRow['icon'] }) {
  if (icon === 'cloud') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8.5 18.5h7.2a3.3 3.3 0 0 0 .3-6.6 4.5 4.5 0 0 0-8.7-1.4A3.8 3.8 0 0 0 8.5 18.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (icon === 'api') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="7" cy="12" r="2.2" fill="currentColor" />
        <circle cx="12" cy="7" r="2.2" fill="currentColor" />
        <circle cx="17" cy="12" r="2.2" fill="currentColor" />
        <circle cx="12" cy="17" r="2.2" fill="currentColor" />
        <path d="M8.9 10.3 10.4 8.8M13.6 8.8l1.5 1.5M8.9 13.7l1.5 1.5M13.6 15.2l1.5-1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (icon === 'iot') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="5.5" width="16" height="10.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9 18.5h6M12 16v2.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    )
  }
  if (icon === 'env') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 4.5 16.7 11H7.3L12 4.5Z" fill="currentColor" />
        <path d="M12 11v7.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="12" cy="20.2" r="1.4" fill="currentColor" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8.5 8.5h7v7h-7z" fill="currentColor" opacity=".15" />
      <path d="M8.5 13h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function StatIcon({ kind }: { kind: 'assets' | 'covered' | 'warning' }) {
  if (kind === 'covered') return <ShieldTickIcon />
  if (kind === 'warning') return <WarningIcon />
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2" y="3" width="5" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <rect x="9" y="3" width="5" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <rect x="2" y="9" width="5" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <rect x="9" y="9" width="5" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

function DiscoveryStatus({ label, tone }: { label: string; tone: DiscoveryTone }) {
  return (
    <span className={`detect-status-pill is-${tone}`}>
      <span className="detect-status-dot" />
      {label}
    </span>
  )
}

function TriggerPill({ label, tone }: { label: string; tone: 'blue' | 'purple' | 'red' }) {
  return <span className={`detect-trigger-pill is-${tone}`}>{label}</span>
}

function VendorMark({ logo, tone }: { logo: string; tone: VendorTone }) {
  return <span className={`detect-vendor-mark is-${tone}`}>{logo}</span>
}

function Rating({ value, reviews }: { value: string; reviews: string }) {
  return (
    <div className="detect-rating">
      <span className="detect-rating-star">★</span>
      <strong>{value}</strong>
      <span>({reviews})</span>
    </div>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true">
      <path d="M2.4 9s2.1-4 6.6-4 6.6 4 6.6 4-2.1 4-6.6 4-6.6-4-6.6-4Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="9" cy="9" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function TablePager({
  label,
  page,
  total,
  onPageChange,
}: {
  label: string
  page: number
  total: number
  onPageChange: (value: number) => void
}) {
  return (
    <footer className="detect-footer">
      <span>{label}</span>
      <div className="detect-footer-actions">
        <button type="button" className="detect-page-nav" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <button type="button" className="detect-page-nav" disabled={page === total} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </footer>
  )
}

function FilterPill({
  icon,
  label,
  onClick,
}: {
  icon?: JSX.Element
  label: string
  onClick: () => void
}) {
  return (
    <button type="button" className="detect-filter-pill" onClick={onClick}>
      {icon}
      <span>{label}</span>
      <ChevronDownIcon />
    </button>
  )
}

export function AssetCoverage() {
  const { show } = useToast()
  const [view, setView] = useState<CoverageTab>('type')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const rows = coverageRows[view]
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((row) => !q || `${row.label} ${row.subtitle}`.toLowerCase().includes(q))
  }, [query, rows])

  return (
    <PageShell
      eyebrow={false}
      title="Asset Coverage"
      description={
        <span className="detect-inline-copy">
          Real-time visibility into enterprise asset security
          <span className="detect-inline-badge">
            <SparklesIcon />
            AI Diagnostics Active
          </span>
        </span>
      }
      actions={
        <>
          <span className="detect-head-meta">Last updated: Just now</span>
          <DetectAction icon={<ExportIcon />} onClick={() => show('Asset coverage report exported.')}>
            Export Report
          </DetectAction>
        </>
      }
    >
      <DetectTabBar
        value={view}
        onChange={(next) => {
          setView(next as CoverageTab)
          setPage(1)
        }}
        tabs={[
          { key: 'type', label: 'By Type' },
          { key: 'environment', label: 'By Environment' },
        ]}
      />

      <section className="detect-metrics-grid is-four">
        <article className="detect-metric-card">
          <header>
            <span>Total Assets</span>
            <span className="detect-metric-icon"><StatIcon kind="assets" /></span>
          </header>
          <strong>14,205</strong>
          <p className="is-green">↗ +12% vs last month</p>
        </article>
        <article className="detect-metric-card">
          <header>
            <span>Covered Assets</span>
            <span className="detect-metric-icon"><StatIcon kind="covered" /></span>
          </header>
          <strong>11,500</strong>
          <p>Securely monitored</p>
        </article>
        <article className="detect-metric-card">
          <header>
            <span>Uncovered Assets</span>
            <span className="detect-metric-icon is-warning"><StatIcon kind="warning" /></span>
          </header>
          <strong>2,705</strong>
          <p className="is-orange">Action required</p>
        </article>
        <article className="detect-metric-card">
          <header>
            <span>Overall Coverage</span>
            <span className="detect-score-chip">Good</span>
          </header>
          <strong>81%</strong>
          <div className="detect-target-row">
            <span>Target: 85%</span>
            <div className="detect-target-track">
              <span style={{ width: '81%' }} />
            </div>
          </div>
        </article>
      </section>

      <section className="detect-panel">
        <div className="detect-panel-toolbar">
          <DetectSearch
            value={query}
            onChange={setQuery}
            placeholder={view === 'type' ? 'Search asset types...' : 'Search environments...'}
          />
        </div>

        <div className="detect-table-wrap">
          <table className="detect-grid-table">
            <thead>
              <tr>
                <th>{view === 'type' ? 'Asset Type' : 'Environment'}</th>
                <th>Total Count</th>
                <th>Covered</th>
                <th>Uncovered</th>
                <th>Coverage Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="detect-leading-copy">
                      <span className={`detect-leading-icon ${row.icon === 'env' ? 'is-orange' : ''}`}>
                        <CoverageLead icon={row.icon} />
                      </span>
                      <div>
                        <strong>{row.label}</strong>
                        <span>{row.subtitle}</span>
                      </div>
                    </div>
                  </td>
                  <td>{row.total}</td>
                  <td className="is-green">{row.covered}</td>
                  <td className="is-orange">{row.uncovered}</td>
                  <td>
                    <CoverageTrack value={row.coverage} />
                    {row.note ? <span className="detect-cell-note">{row.note}</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <TablePager label="Showing 4 of 8 asset types" page={page} total={2} onPageChange={setPage} />
      </section>
    </PageShell>
  )
}

export function DiscoveryRuns() {
  const { show } = useToast()
  const [view, setView] = useState<DiscoveryTab>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const config = discoveryConfigs[view]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return config.rows.filter((row) => JSON.stringify(row).toLowerCase().includes(q))
  }, [config.rows, query])

  return (
    <PageShell
      eyebrow={false}
      title="Discovery Runs History"
      description="Comprehensive audit log of automated and manual discovery activities."
      actions={
        <DetectAction tone="primary" icon={<RunIcon />} onClick={() => show('Discovery export queued.')}>
          Export Results
        </DetectAction>
      }
    >
      <DetectTabBar
        value={view}
        onChange={(next) => {
          setView(next as DiscoveryTab)
          setPage(1)
        }}
        tabs={[
          { key: 'all', label: 'All' },
          { key: 'manual', label: 'Manual' },
          { key: 'scheduled', label: 'Scheduled' },
          { key: 'cicd', label: 'CI/CD Triggered' },
        ]}
      />

      {config.summary.kind === 'all' ? (
        <section className="detect-metrics-grid is-three">
          <article className="detect-metric-card">
            <header>
              <span>{config.summary.totalLabel}</span>
              <span className="detect-metric-icon"><ActivityIcon /></span>
            </header>
            <strong>{config.summary.totalValue}</strong>
          </article>
          <article className="detect-metric-card">
            <header>
              <span>Trigger Distribution</span>
              <span className="detect-metric-icon"><ActivityIcon /></span>
            </header>
            <div className="detect-distribution-row">
              <strong>{config.summary.distributionValue}</strong>
              <div className="detect-distribution-list">
                {config.summary.distribution.map((item) => (
                  <div key={item.label}>
                    <span className={`detect-legend-dot is-${item.tone}`} />
                    <em>{item.label}</em>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </article>
          <article className="detect-metric-card">
            <header>
              <span>Average Runtime</span>
              <span className="detect-metric-icon"><ActivityIcon /></span>
            </header>
            <strong>{config.summary.runtimeValue}</strong>
          </article>
        </section>
      ) : (
        <section className="detect-metrics-grid is-three">
          {config.summary.cards.map((card) => (
            <article key={card.label} className="detect-metric-card">
              <header>
                <span>{card.label}</span>
                <span className="detect-metric-icon"><ActivityIcon /></span>
              </header>
              <div className="detect-metric-main">
                <strong>{card.value}</strong>
                {card.helper ? <span className={card.accent === 'green' ? 'is-green' : undefined}>{card.helper}</span> : null}
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="detect-panel">
        <div className="detect-panel-toolbar is-split">
          <DetectSearch value={query} onChange={setQuery} placeholder="Search by Run ID or Commit Hash..." className="is-wide" />
          <button type="button" className="detect-filter-button" onClick={() => show('Discovery filters opened.')}>
            <FilterIcon />
            <span>Filter</span>
          </button>
        </div>

        <div className="detect-table-wrap">
          {view === 'all' ? (
            <table className="detect-grid-table detect-grid-table-discovery">
              <thead>
                <tr>
                  <th>Run ID</th>
                  <th>Trigger Source</th>
                  <th>Status</th>
                  <th>Assets</th>
                  <th>Findings</th>
                  <th>Start Time / Duration</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(filtered as DiscoveryRow[]).map((row) => (
                  <tr key={row.id}>
                    <td className="is-orange-link">{row.id}</td>
                    <td><TriggerPill label={row.trigger} tone={row.triggerTone} /></td>
                    <td><DiscoveryStatus label={row.status.toUpperCase()} tone={row.statusTone} /></td>
                    <td><span className="detect-soft-chip">{row.assets}</span></td>
                    <td><span className="detect-soft-chip">{row.findings}</span></td>
                    <td>
                      <div className="detect-stacked-cell">
                        <strong>{row.start}</strong>
                        <span className={row.statusTone === 'amber' || row.statusTone === 'red' ? 'is-orange' : undefined}>{row.meta}</span>
                      </div>
                    </td>
                    <td className="detect-eye-cell">
                      <button type="button" className="detect-eye-button" onClick={() => show(`${row.id} opened.`)}>
                        <EyeIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="detect-grid-table detect-grid-table-discovery">
              <thead>
                <tr>
                  <th>Run ID</th>
                  <th>Triggered By</th>
                  <th>Status</th>
                  <th>Assets</th>
                  <th>Findings</th>
                  <th>Start Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(filtered as ManualDiscoveryRow[]).map((row) => (
                  <tr key={row.id}>
                    <td className="is-orange-link">{row.id}</td>
                    <td>
                      <div className="detect-owner-cell">
                        <span className={`detect-avatar-dot is-${row.tone}`}>{row.initials}</span>
                        <strong>{row.owner}</strong>
                      </div>
                    </td>
                    <td><DiscoveryStatus label={row.status.toUpperCase()} tone={row.statusTone} /></td>
                    <td><span className="detect-soft-chip">{row.assets}</span></td>
                    <td><span className="detect-soft-chip">{row.findings}</span></td>
                    <td>
                      <div className="detect-stacked-cell">
                        <strong>{row.start}</strong>
                        <span className={row.statusTone === 'amber' || row.statusTone === 'red' ? 'is-orange' : undefined}>{row.meta}</span>
                      </div>
                    </td>
                    <td className="detect-eye-cell">
                      <button type="button" className="detect-eye-button" onClick={() => show(`${row.id} opened.`)}>
                        <EyeIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <TablePager label={config.footer} page={page} total={3} onPageChange={setPage} />
      </section>
    </PageShell>
  )
}

export function Integrations() {
  const { show } = useToast()
  const [category, setCategory] = useState<IntegrationCategory>('application')
  const [query, setQuery] = useState('')

  const cards = useMemo(() => {
    const q = query.trim().toLowerCase()
    return integrations[category].filter((card) => !q || `${card.name} ${card.description} ${card.tag}`.toLowerCase().includes(q))
  }, [category, query])

  return (
    <PageShell
      eyebrow={false}
      title="Integrations"
      description="Connect your existing security tools to Hive for unified vulnerability management and AI-driven remediation."
    >
      <section className="detect-filter-surface">
        <DetectSearch value={query} onChange={setQuery} placeholder="Search for scanners (e.g., Snyk, SonarQube)..." className="is-wide" />
        <div className="detect-toggle-row">
          <button
            type="button"
            className={`detect-toggle-pill ${category === 'application' ? 'is-active' : ''}`}
            onClick={() => setCategory('application')}
          >
            Application & Supply Chain
          </button>
          <button
            type="button"
            className={`detect-toggle-pill ${category === 'ticketing' ? 'is-active' : ''}`}
            onClick={() => setCategory('ticketing')}
          >
            Ticketing and Alert
          </button>
        </div>
      </section>

      <section className="detect-integration-grid-v2">
        {cards.map((card) => (
          <article key={card.id} className="detect-integration-card-v2">
            <header className="detect-card-top">
              <VendorMark logo={card.logo} tone={card.logoTone} />
              {card.tag ? <span className="detect-tag-chip">{card.tag}</span> : <span />}
            </header>
            <strong className="detect-card-title">{card.name}</strong>
            <p className="detect-card-copy">{card.description}</p>
            <Rating value={card.rating} reviews={card.reviews} />
            <footer className="detect-card-actions">
              <button
                type="button"
                className={`detect-card-button ${card.action === 'Configure' ? 'is-primary' : ''}`}
                onClick={() => show(`${card.name} ${card.action.toLowerCase()} opened.`)}
              >
                {card.action}
              </button>
              {card.menu ? (
                <button type="button" className="detect-card-menu" onClick={() => show(`${card.name} options opened.`)}>
                  <MoreIcon />
                </button>
              ) : null}
            </footer>
          </article>
        ))}
      </section>
    </PageShell>
  )
}

export function ByosIngestHistory() {
  const { show } = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | 'success' | 'partial' | 'failed'>('all')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ingestRows.filter((row) => {
      if (status !== 'all' && row.status.toLowerCase() !== status) return false
      return !q || JSON.stringify(row).toLowerCase().includes(q)
    })
  }, [query, status])

  return (
    <PageShell
      eyebrow={false}
      title="Ingest History"
      description="Monitor the status, health, and volume of your data ingestion pipelines."
      actions={
        <>
          <DetectAction icon={<ExportIcon />} onClick={() => show('Ingest history exported as CSV.')}>
            Export CSV
          </DetectAction>
          <DetectAction tone="primary" icon={<ActivityIcon />} onClick={() => show('Ingestion refresh started.')}>
            Refresh Data
          </DetectAction>
        </>
      }
    >
      <section className="detect-info-banner">
        <span className="detect-info-icon">
          <WarningIcon />
        </span>
        <div>
          <strong>System Health Insight</strong>
          <p>Healthy ingestion ensures the AI detection engine operates on the most current environment data. Check failed runs immediately to prevent detection gaps.</p>
        </div>
      </section>

      <section className="detect-filter-surface is-ingest">
        <DetectSearch value={query} onChange={setQuery} placeholder="Search by Run ID or Scanner Name..." className="is-wide" />
        <div className="detect-filter-row">
          <FilterPill label="All Scanner" onClick={() => show('Scanner filter opened.')} />
          <FilterPill
            label={status === 'all' ? 'Status' : status[0].toUpperCase() + status.slice(1)}
            onClick={() => setStatus(status === 'all' ? 'success' : status === 'success' ? 'partial' : status === 'partial' ? 'failed' : 'all')}
          />
          <FilterPill icon={<CalendarIcon />} label="Last 14 Days" onClick={() => show('Date range selector opened.')} />
        </div>
      </section>

      <section className="detect-panel">
        <div className="detect-table-wrap">
          <table className="detect-grid-table detect-grid-table-ingest">
            <thead>
              <tr>
                <th>Source Scanner</th>
                <th>Run ID</th>
                <th>Timestamp</th>
                <th>Record Count</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="detect-leading-copy">
                      <span className={`detect-source-dot is-${row.scannerTone}`} />
                      <div>
                        <strong>{row.scanner}</strong>
                        <span>{row.region}</span>
                      </div>
                    </div>
                  </td>
                  <td>{row.runId}</td>
                  <td>
                    <div className="detect-stacked-cell">
                      <strong>{row.date}</strong>
                      <span>{row.time}</span>
                    </div>
                  </td>
                  <td>{row.records}</td>
                  <td>
                    <span className={`detect-success-pill is-${row.tone}`}>
                      <span className="detect-status-dot" />
                      {row.status}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="detect-details-link" onClick={() => show(`${row.runId} details opened.`)}>
                      {row.actionLabel}
                      <ChevronRightIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <TablePager label="Showing 1 to 5 of 128 results" page={page} total={3} onPageChange={setPage} />
      </section>
    </PageShell>
  )
}
