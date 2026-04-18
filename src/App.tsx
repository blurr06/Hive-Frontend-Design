import { useEffect, useMemo, useState, type SVGProps } from 'react'
import accountAvatar from './assets/account-avatar.png'
import hiveBee from './assets/hive-bee.png'
import hayrokMark from './assets/hayrok-mark.png'

type PortalKey = 'user' | 'admin' | 'auditor'
type RangeKey = '7' | '14' | '28' | '90'
type ValidatedView = 'count' | 'severity'
type SidebarGroupKey = 'exposure' | 'validations' | 'detect'
type SearchItemKind = 'nav' | 'action'

type SidebarItem = {
  id: string
  label: string
}

type SearchItem = {
  id: string
  label: string
  section: string
  kind: SearchItemKind
}

type ActionCard = {
  id: string
  label: string
  description: string
}

type ComplianceSnapshotItem = {
  shortLabel: string
  title: string
  updated: string
  score: string
  status: string
  tone: 'pass' | 'risk' | 'pending'
}

type DispositionItem = {
  label: string
  percent: string
  count: string
  color: string
  width: string
}

type CveItem = {
  name: string
  severity: 'CRITICAL' | 'HIGH'
  instances: string
  tone: 'critical' | 'high'
  width: string
}

const portalItems: Array<{
  key: PortalKey
  label: string
  icon: 'users' | 'shield' | 'audit'
  locked: boolean
}> = [
  { key: 'user', label: 'User Portal', icon: 'users', locked: false },
  { key: 'admin', label: 'Admin Portal', icon: 'shield', locked: true },
  { key: 'auditor', label: 'Auditor Portal', icon: 'audit', locked: true },
]

const exposureItems: SidebarItem[] = [
  { id: 'exposure-summary', label: 'Exposure Posture Summary' },
  { id: 'active-validation-summary', label: 'Active Validation Summary' },
  { id: 'risk-decision-summary', label: 'Risk Decision Summary' },
  { id: 'compliance-readiness', label: 'Compliance Readiness Snapshot' },
  { id: 'supply-chain-governance', label: 'Supply Chain Governance' },
  { id: 'global-sbom-summary', label: 'Global SBOM Summary' },
]

const validationItems: SidebarItem[] = [
  { id: 'validation-runs', label: 'Validation Runs' },
  { id: 'validation-scheduled', label: 'Scheduled' },
  { id: 'validated-findings', label: 'Validated Findings' },
  { id: 'blocked-policy', label: 'Blocked / Waiting (Policy)' },
]

const detectItems: SidebarItem[] = [
  { id: 'risk-signals', label: 'Risk Signals' },
  { id: 'asset-inventory', label: 'Asset Inventory' },
]

const rangeOptions: Array<{ key: RangeKey; label: string }> = [
  { key: '7', label: 'Last 7 Days' },
  { key: '14', label: 'Last 14 Days' },
  { key: '28', label: 'Last 28 Days' },
  { key: '90', label: 'Last 90 Days' },
]

const executiveActions: ActionCard[] = [
  {
    id: 'export-executive-pdf',
    label: 'Export Executive PDF',
    description: 'Prepared the latest executive-ready PDF export.',
  },
  {
    id: 'schedule-compliance-scan',
    label: 'Schedule Compliance Scan',
    description: 'Queued a new compliance validation run for the selected range.',
  },
  {
    id: 'view-security-details',
    label: 'View Security Details',
    description: 'Opened the underlying security detail context for this summary.',
  },
]

const complianceSnapshot: ComplianceSnapshotItem[] = [
  {
    shortLabel: 'PCI',
    title: 'PCI-DSS v4.0',
    updated: 'Validated 2h ago',
    score: '100%',
    status: 'Pass',
    tone: 'pass',
  },
  {
    shortLabel: 'SOC',
    title: 'SOC 2 Type II',
    updated: 'Validated 1d ago',
    score: '92%',
    status: 'At Risk',
    tone: 'risk',
  },
  {
    shortLabel: 'ISO',
    title: 'ISO 27001',
    updated: 'Validated 5h ago',
    score: '--',
    status: 'Pending',
    tone: 'pending',
  },
]

const dispositionItems: DispositionItem[] = [
  { label: 'Fixed', percent: '45%', count: '(124)', color: '#10b981', width: '45%' },
  { label: 'Accepted', percent: '25%', count: '(68)', color: '#f59e0b', width: '25%' },
  { label: 'False Positive', percent: '18%', count: '(42)', color: '#94a3b8', width: '18%' },
  { label: 'Deferred', percent: '12%', count: '(28)', color: '#fb7185', width: '12%' },
]

const cveItems: CveItem[] = [
  {
    name: 'CVE-2023-4863',
    severity: 'CRITICAL',
    instances: '32 Instances',
    tone: 'critical',
    width: '85%',
  },
  {
    name: 'CVE-2023-29325',
    severity: 'HIGH',
    instances: '24 Instances',
    tone: 'high',
    width: '65%',
  },
  {
    name: 'CVE-2021-44228',
    severity: 'HIGH',
    instances: '18 Instances',
    tone: 'high',
    width: '45%',
  },
]

const notificationItems = [
  {
    title: 'Exploit path confirmed',
    copy: 'Revenue-critical production path validated 9 minutes ago.',
  },
  {
    title: 'Compliance scan overdue',
    copy: 'SOC 2 evidence validation needs a rerun for this workspace.',
  },
  {
    title: 'Security detail updated',
    copy: 'Disposition counts changed after the last remediation sync.',
  },
]

const assistPrompts = [
  'Summarize the 3 exploitable attack paths for leadership.',
  'Explain why SOC 2 is marked At Risk.',
  'Generate a remediation brief for the top CVE recurrence.',
]

function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <circle cx="9" cy="9" r="5.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="m13.4 13.4 3.2 3.2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  )
}

function SparklesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M12 3.5 13.7 8l4.3 1.7-4.3 1.7L12 16l-1.7-4.6L6 9.7 10.3 8 12 3.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <path d="m18.6 4.5.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7.7-1.9Z" fill="currentColor" />
      <path d="m5.3 15.8.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6.6-1.5Z" fill="currentColor" />
    </svg>
  )
}

function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 24 24" {...props}>
      <path
        d="M7.5 17.5h9c-.9-1-.9-2.1-.9-4.7 0-2.7-1.6-4.8-3.6-5.3v-.8a1.1 1.1 0 1 0-2.2 0v.8c-2 .5-3.6 2.6-3.6 5.3 0 2.6 0 3.7-.9 4.7Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <path d="M10 18.5a2 2 0 0 0 4 0" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  )
}

function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 16 16" {...props}>
      <path d="m4 6 4 4 4-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  )
}

function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 16 16" {...props}>
      <path d="m6 4 4 4-4 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  )
}

function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 16 16" {...props}>
      <path
        d="M2.8 7 8 2.8 13.2 7v5.1a.9.9 0 0 1-.9.9H9.6V10H6.4v3H3.7a.9.9 0 0 1-.9-.9V7Z"
        fill="currentColor"
      />
    </svg>
  )
}

function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <rect x="3.2" y="4.8" width="13.6" height="11.6" rx="2.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6.2 3.5v3M13.8 3.5v3M3.5 8.2h13" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  )
}

function FilterIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <path d="M4 6h12M6.5 10h7M8.5 14h3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
    </svg>
  )
}

function SaveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <path
        d="M5 3.5h8.5l3 3V16a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-11a1.5 1.5 0 0 1 1.5-1.5Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
      <path d="M6.5 3.8v4h6v-4M7.5 12.2h5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  )
}

function MoreIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="currentColor" viewBox="0 0 20 20" {...props}>
      <circle cx="5" cy="10" r="1.4" />
      <circle cx="10" cy="10" r="1.4" />
      <circle cx="15" cy="10" r="1.4" />
    </svg>
  )
}

function InfoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 16 16" {...props}>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 7v3.2M8 5.3h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  )
}

function ExportIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <rect x="3.5" y="4" width="13" height="10.5" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7 8h6M7 11h4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
      <path d="m11 14.8 2 2 3-3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  )
}

function ClockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <circle cx="10" cy="10" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 6.7V10l2.3 1.6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  )
}

function DetailsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" viewBox="0 0 20 20" {...props}>
      <path d="M4 5.5h7M4 10h7M4 14.5h5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
      <rect x="12.2" y="4.2" width="3.8" height="3.8" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <path d="m11.8 13.6 1.6-1.6 2.1 2.1 2.4-2.4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  )
}

function PortalGlyph({ variant }: { variant: 'users' | 'shield' | 'audit' }) {
  if (variant === 'users') {
    return (
      <svg className="sidebar-glyph" fill="none" viewBox="0 0 18 18">
        <circle cx="6" cy="7" r="2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="12" cy="7" r="2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.5 14c.7-1.6 2-2.4 4-2.4 2 0 3.3.8 4 2.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
      </svg>
    )
  }

  if (variant === 'shield') {
    return (
      <svg className="sidebar-glyph" fill="none" viewBox="0 0 18 18">
        <path
          d="M9 2.8 13.7 4.6v3.2c0 3-1.8 5.5-4.7 7.3-3-1.8-4.7-4.2-4.7-7.3V4.6L9 2.8Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.4"
        />
      </svg>
    )
  }

  return (
    <svg className="sidebar-glyph" fill="none" viewBox="0 0 18 18">
      <circle cx="9" cy="9" r="5.8" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9" cy="9" r="2.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M9 3v2M9 13v2M3 9h2M13 9h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  )
}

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
      <path
        d="M28 6 48 13v13.4c0 13-7.8 23.3-20 30.3C15.8 49.7 8 39.4 8 26.4V13L28 6Z"
        stroke="currentColor"
        strokeWidth="3.4"
      />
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
      <path
        d="M94 34v13M94 105v13M52 76h13M123 76h13M65 48l9 9M114 97l9 9M65 104l9-9M114 55l9-9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  )
}

function RangeMenu({
  selectedRange,
  onSelect,
}: {
  selectedRange: RangeKey
  onSelect: (key: RangeKey) => void
}) {
  return (
    <div className="menu-popover range-menu">
      {rangeOptions.map((option) => (
        <button
          key={option.key}
          className={`menu-option ${selectedRange === option.key ? 'is-selected' : ''}`}
          onClick={() => onSelect(option.key)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedPortal, setSelectedPortal] = useState<PortalKey>('user')
  const [selectedRange, setSelectedRange] = useState<RangeKey>('28')
  const [validatedView, setValidatedView] = useState<ValidatedView>('count')
  const [rangeOpen, setRangeOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [assistOpen, setAssistOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [activeSidebarItem, setActiveSidebarItem] = useState('home')
  const [expandedGroups, setExpandedGroups] = useState<Record<SidebarGroupKey, boolean>>({
    exposure: true,
    validations: true,
    detect: true,
  })

  const searchItems = useMemo<SearchItem[]>(
    () => [
      { id: 'home', label: 'Home', section: 'Main', kind: 'nav' },
      ...exposureItems.map((item) => ({ id: item.id, label: item.label, section: 'Exposure Posture', kind: 'nav' as const })),
      ...validationItems.map((item) => ({ id: item.id, label: item.label, section: 'Validations', kind: 'nav' as const })),
      ...detectItems.map((item) => ({ id: item.id, label: item.label, section: 'Detect (Codefabrics)', kind: 'nav' as const })),
      ...executiveActions.map((item) => ({ id: item.id, label: item.label, section: 'Executive Actions', kind: 'action' as const })),
    ],
    [],
  )

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []
    return searchItems.filter((item) => item.label.toLowerCase().includes(query)).slice(0, 7)
  }, [searchItems, searchQuery])

  useEffect(() => {
    if (!toast) return

    const timeout = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        setRangeOpen(false)
        setNotificationsOpen(false)
        setAccountOpen(false)
        setAssistOpen(false)
        setSearchQuery('')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const selectedRangeLabel = rangeOptions.find((option) => option.key === selectedRange)?.label ?? 'Last 28 Days'

  const handleSidebarItemClick = (item: SidebarItem) => {
    setActiveSidebarItem(item.id)
    setToast(`${item.label} is available as the next screen in this prototype.`)
  }

  const handlePortalClick = (key: PortalKey, label: string, locked: boolean) => {
    if (locked) {
      setToast(`${label} is locked in the current workspace.`)
      return
    }

    setSelectedPortal(key)
    setToast(`${label} selected.`)
  }

  const handleTopAction = (message: string) => {
    setToast(message)
    setNotificationsOpen(false)
    setAccountOpen(false)
    setAssistOpen(false)
    setRangeOpen(false)
  }

  const handleSearchSelect = (item: SearchItem) => {
    setSearchQuery('')
    if (item.kind === 'nav') {
      setActiveSidebarItem(item.id)
      setToast(`${item.label} selected.`)
      return
    }

    const action = executiveActions.find((candidate) => candidate.id === item.id)
    if (action) {
      handleTopAction(action.description)
    }
  }

  return (
    <div className="app-frame" data-node-id="242:17454">
      <div
        aria-hidden={!sidebarOpen}
        className={`app-scrim ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="dashboard-shell">
        <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`} data-node-id="628:45630">
          <div className="sidebar-brand" data-node-id="628:45631">
            <div className="brand-lockup">
              <div className="brand-mark-wrap">
                <img alt="Hayrok mark" className="brand-mark" src={hayrokMark} />
              </div>
              <div className="brand-copy">
                <span className="brand-name">Hayrok</span>
                <span className="brand-product">
                  <img alt="" src={hiveBee} />
                  HIVE
                </span>
              </div>
            </div>

            <button aria-label="Workspace apps" className="brand-apps-button" type="button">
              <svg fill="none" viewBox="0 0 24 20">
                <rect x="1.5" y="1.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
                <rect x="14.5" y="1.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
                <rect x="1.5" y="11.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
                <rect x="14.5" y="11.5" width="8" height="8" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>

          <div className="sidebar-scroll">
            <div className="sidebar-label sidebar-label-main">MAIN</div>

            <section className="sidebar-block">
              <div className="sidebar-label">Portal Switcher</div>
              <div className="sidebar-stack">
                {portalItems.map((item) => (
                  <button
                    key={item.key}
                    className={`portal-button ${selectedPortal === item.key ? 'is-active' : ''}`}
                    onClick={() => handlePortalClick(item.key, item.label, item.locked)}
                    type="button"
                  >
                    <span className="portal-button-main">
                      <PortalGlyph variant={item.icon} />
                      <span>{item.label}</span>
                    </span>
                    {item.locked ? (
                      <svg className="portal-lock-icon" fill="none" viewBox="0 0 18 18">
                        <rect x="4.6" y="8" width="8.8" height="5.6" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
                        <path d="M6.7 8V6.5a2.3 2.3 0 0 1 4.6 0V8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" />
                      </svg>
                    ) : (
                      <span className="portal-live-dot" />
                    )}
                  </button>
                ))}
              </div>
            </section>

            <section className="sidebar-block">
              <div className="sidebar-label">Current Organization</div>
              <button
                className="org-selector"
                onClick={() => handleTopAction('Organization switcher is available in the full app shell.')}
                type="button"
              >
                <span className="org-selector-main">
                  <span className="org-chip">OA</span>
                  <span className="org-name">ORG A</span>
                </span>
                <ChevronDownIcon />
              </button>
            </section>

            <section className="sidebar-block">
              <div className="sidebar-label">Main</div>
              <button
                className={`sidebar-link ${activeSidebarItem === 'home' ? 'is-current' : ''}`}
                onClick={() => setActiveSidebarItem('home')}
                type="button"
              >
                Home
              </button>
            </section>

            <SidebarMenu
              expanded={expandedGroups.exposure}
              items={exposureItems}
              onItemClick={handleSidebarItemClick}
              onToggle={() =>
                setExpandedGroups((current) => ({ ...current, exposure: !current.exposure }))
              }
              title="Exposure Posture"
              label="Exposure Posture"
              activeItem={activeSidebarItem}
            />

            <SidebarMenu
              expanded={expandedGroups.validations}
              items={validationItems}
              onItemClick={handleSidebarItemClick}
              onToggle={() =>
                setExpandedGroups((current) => ({ ...current, validations: !current.validations }))
              }
              title="Validations"
              label="Monitor (Genesis)"
              activeItem={activeSidebarItem}
            />

            <SidebarMenu
              expanded={expandedGroups.detect}
              items={detectItems}
              onItemClick={handleSidebarItemClick}
              onToggle={() =>
                setExpandedGroups((current) => ({ ...current, detect: !current.detect }))
              }
              title="Detect (Codefabrics)"
              label="Codefabrics"
              activeItem={activeSidebarItem}
            />

            <button className="explore-button" onClick={() => handleTopAction('Explore launched from the navigation shell.')} type="button">
              <span>Explore</span>
              <ChevronRightIcon />
            </button>
          </div>
        </aside>

        <div className="workspace">
          <header className="topbar" data-node-id="242:18151">
            <button
              aria-label="Open sidebar"
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <span />
              <span />
              <span />
            </button>

            <div className="topbar-search-wrap">
              <label className="topbar-search">
                <SearchIcon />
                <input
                  aria-label="Search"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search"
                  value={searchQuery}
                />
              </label>

              {searchResults.length > 0 ? (
                <div className="menu-popover search-results">
                  {searchResults.map((item) => (
                    <button key={item.id} className="search-result" onClick={() => handleSearchSelect(item)} type="button">
                      <span className="search-result-title">{item.label}</span>
                      <span className="search-result-section">{item.section}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="topbar-actions">
              <div className="topbar-action-wrap">
                <button
                  className={`assist-button ${assistOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setAssistOpen((current) => !current)
                    setNotificationsOpen(false)
                    setAccountOpen(false)
                  }}
                  type="button"
                >
                  <SparklesIcon />
                  <span>Hay Assist</span>
                </button>

                {assistOpen ? (
                  <div className="menu-popover assist-menu">
                    <div className="menu-title">Hay Assist</div>
                    {assistPrompts.map((prompt) => (
                      <button key={prompt} className="menu-option menu-option-multiline" onClick={() => handleTopAction(prompt)} type="button">
                        {prompt}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="topbar-action-wrap">
                <button
                  aria-label="Notifications"
                  className={`notification-button ${notificationsOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setNotificationsOpen((current) => !current)
                    setAssistOpen(false)
                    setAccountOpen(false)
                  }}
                  type="button"
                >
                  <BellIcon />
                </button>

                {notificationsOpen ? (
                  <div className="menu-popover notification-menu">
                    <div className="menu-title">Notifications</div>
                    {notificationItems.map((item) => (
                      <button key={item.title} className="menu-option menu-option-multiline" onClick={() => handleTopAction(item.title)} type="button">
                        <span className="menu-option-title">{item.title}</span>
                        <span className="menu-option-copy">{item.copy}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="topbar-action-wrap">
                <button
                  className={`account-button ${accountOpen ? 'is-open' : ''}`}
                  onClick={() => {
                    setAccountOpen((current) => !current)
                    setNotificationsOpen(false)
                    setAssistOpen(false)
                  }}
                  type="button"
                >
                  <span className="account-button-main">
                    <img alt="Account avatar" src={accountAvatar} />
                    <span>Hayrok Inc.</span>
                  </span>
                  <ChevronDownIcon />
                </button>

                {accountOpen ? (
                  <div className="menu-popover account-menu">
                    <button className="menu-option" onClick={() => handleTopAction('Profile opened.')} type="button">
                      Profile
                    </button>
                    <button className="menu-option" onClick={() => handleTopAction('Workspace settings opened.')} type="button">
                      Workspace Settings
                    </button>
                    <button className="menu-option is-danger" onClick={() => handleTopAction('Signed out of the prototype shell.')} type="button">
                      Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          <div className="breadcrumb-bar" data-node-id="242:18125">
            <div className="breadcrumb-trail">
              <HomeIcon />
              <ChevronRightIcon />
              <span className="breadcrumb-accent">Exposure Posture</span>
              <ChevronRightIcon />
              <span className="breadcrumb-text">Exposure Posture Summary</span>
            </div>
          </div>

          <main className="dashboard" data-node-id="242:17455">
            <section className="dashboard-toolbar" data-node-id="242:17493">
              <div className="toolbar-left">
                <div className="toolbar-range-wrap">
                  <button
                    className={`range-button ${rangeOpen ? 'is-open' : ''}`}
                    onClick={() => {
                      setRangeOpen((current) => !current)
                      setNotificationsOpen(false)
                      setAccountOpen(false)
                    }}
                    type="button"
                  >
                    <CalendarIcon />
                    <span>{selectedRangeLabel}</span>
                    <ChevronDownIcon />
                  </button>

                  {rangeOpen ? (
                    <RangeMenu
                      onSelect={(key) => {
                        setSelectedRange(key)
                        setRangeOpen(false)
                        setToast(`${rangeOptions.find((option) => option.key === key)?.label} applied.`)
                      }}
                      selectedRange={selectedRange}
                    />
                  ) : null}
                </div>

                <span className="toolbar-divider" />

                <button
                  className={`filter-button ${filtersOpen ? 'is-open' : ''}`}
                  onClick={() => setFiltersOpen((current) => !current)}
                  type="button"
                >
                  <FilterIcon />
                  <span>Filter</span>
                </button>
              </div>

              <button className="save-button" onClick={() => handleTopAction('Current view saved.')} type="button">
                <SaveIcon />
                <span>Save View</span>
              </button>
            </section>

            {filtersOpen ? (
              <div className="filter-chip-row">
                <button className="filter-chip" onClick={() => handleTopAction('Severity filter set to All severities.')} type="button">
                  All severities
                </button>
                <button className="filter-chip" onClick={() => handleTopAction('Scope filter set to Production.')} type="button">
                  Production
                </button>
                <button className="filter-chip" onClick={() => handleTopAction('Business filter set to Revenue critical.')} type="button">
                  Revenue critical
                </button>
              </div>
            ) : null}

            <section className="metrics-grid" data-node-id="242:17533">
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
                  <button className="mini-stat mini-stat-primary" onClick={() => handleTopAction('15 validated paths in scope.')} type="button">
                    <strong>15</strong>
                    <span>PATHS</span>
                  </button>
                  <button className="mini-stat" onClick={() => handleTopAction('3 critical validated paths remain open.')} type="button">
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
                  <button className="compliance-mini-card" onClick={() => handleTopAction('SOC 2 readiness is at 98%.')} type="button">
                    <span>SOC 2</span>
                    <strong className="is-green">98%</strong>
                  </button>
                  <button className="compliance-mini-card" onClick={() => handleTopAction('PCI-DSS readiness is at 100%.')} type="button">
                    <span>PCI-DSS</span>
                    <strong className="is-green">100%</strong>
                  </button>
                  <button className="compliance-mini-card" onClick={() => handleTopAction('NIST readiness is at 82%.')} type="button">
                    <span>NIST</span>
                    <strong className="is-orange">82%</strong>
                  </button>
                  <button className="compliance-mini-link" onClick={() => handleTopAction('Showing all compliance readiness entries.')} type="button">
                    <ChevronRightIcon />
                    <span>View All</span>
                  </button>
                </div>
              </article>
            </section>

            <section className="insight-grid" data-node-id="242:17643">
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
                    container (CVE- 2024-2118) combined with weak API controls.
                  </p>
                  <div className="insight-actions">
                    <span className="confidence-pill">Confidence: High (94%)</span>
                    <button className="ghost-link" onClick={() => handleTopAction('Full executive analysis opened.')} type="button">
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
                    <button
                      key={item.id}
                      className="action-row"
                      onClick={() => handleTopAction(item.description)}
                      type="button"
                    >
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
              <article className="card chart-card" data-node-id="242:17845">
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

              <article className="card compliance-card" data-node-id="242:17701">
                <div className="card-header">
                  <div>
                    <h3>Compliance Snapshot</h3>
                  </div>
                  <button className="icon-button-subtle" onClick={() => handleTopAction('More compliance options opened.')} type="button">
                    <MoreIcon />
                  </button>
                </div>

                <div className="compliance-list">
                  {complianceSnapshot.map((item) => (
                    <button
                      key={item.title}
                      className="compliance-row"
                      onClick={() => handleTopAction(`${item.title} selected.`)}
                      type="button"
                    >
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
              <article className="card validated-card" data-node-id="242:17887">
                <div className="card-header">
                  <h3>Validated Findings</h3>
                  <div className="tab-switch">
                    <button
                      className={validatedView === 'count' ? 'is-active' : ''}
                      onClick={() => setValidatedView('count')}
                      type="button"
                    >
                      Count
                    </button>
                    <button
                      className={validatedView === 'severity' ? 'is-active' : ''}
                      onClick={() => setValidatedView('severity')}
                      type="button"
                    >
                      Severity
                    </button>
                  </div>
                </div>

                {validatedView === 'count' ? (
                  <div className="validated-count-view">
                    <div className="validated-donut-wrap">
                      <div className="validated-donut">
                        <div className="validated-donut-inner">
                          <strong>210</strong>
                          <span>TOTAL</span>
                        </div>
                      </div>
                    </div>

                    <div className="validated-legend">
                      <div className="validated-legend-row">
                        <span className="validated-legend-label">
                          <span className="severity-dot is-critical" />
                          Critical
                        </span>
                        <strong>12</strong>
                      </div>
                      <div className="validated-legend-row">
                        <span className="validated-legend-label">
                          <span className="severity-dot is-high" />
                          High
                        </span>
                        <strong>28</strong>
                      </div>
                      <div className="validated-legend-row">
                        <span className="validated-legend-label">
                          <span className="severity-dot is-medium" />
                          Medium
                        </span>
                        <strong>45</strong>
                      </div>
                    </div>
                  </div>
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

              <article className="card disposition-card" data-node-id="242:17753">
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
                    <button
                      key={item.label}
                      className="disposition-row"
                      onClick={() => handleTopAction(`${item.label}: ${item.percent} ${item.count}`)}
                      type="button"
                    >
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

              <article className="card velocity-card" data-node-id="242:17807">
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
                  <button className="icon-button-subtle" onClick={() => handleTopAction('More resolution options opened.')} type="button">
                    <MoreIcon />
                  </button>
                </div>

                <ResolutionVelocityChart />
              </article>
            </section>

            <section className="card cve-card" data-node-id="242:17932">
              <div className="card-header">
                <h3>Top CVE Recurrence</h3>
                <button className="ghost-link ghost-link-orange" onClick={() => handleTopAction('Showing the full CVE recurrence list.')} type="button">
                  <span>View All</span>
                  <ChevronRightIcon />
                </button>
              </div>

              <div className="cve-list">
                {cveItems.map((item) => (
                  <button
                    key={item.name}
                    className="cve-row"
                    onClick={() => handleTopAction(`${item.name} has ${item.instances.toLowerCase()}.`)}
                    type="button"
                  >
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

            {toast ? <div className="toast">{toast}</div> : null}
          </main>
        </div>
      </div>
    </div>
  )
}

function SidebarMenu({
  title,
  label,
  items,
  expanded,
  activeItem,
  onToggle,
  onItemClick,
}: {
  title: string
  label: string
  items: SidebarItem[]
  expanded: boolean
  activeItem: string
  onToggle: () => void
  onItemClick: (item: SidebarItem) => void
}) {
  return (
    <section className="sidebar-block">
      <button className="sidebar-group-trigger" onClick={onToggle} type="button">
        <span className="sidebar-label">{title}</span>
        <ChevronDownIcon className={expanded ? 'is-open' : ''} />
      </button>
      <div className="sidebar-group-name">{label}</div>
      {expanded ? (
        <div className="sidebar-stack">
          {items.map((item) => (
            <button
              key={item.id}
              className={`sidebar-sub-link ${activeItem === item.id ? 'is-active' : ''}`}
              onClick={() => onItemClick(item)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}

function RiskExposureChart() {
  return (
    <div className="trend-chart">
      <svg aria-hidden="true" className="trend-chart-svg" viewBox="0 0 532 224">
        <rect x="0.5" y="0.5" width="531" height="223" rx="8" fill="#fff" stroke="#f1f5f9" />
        <path d="M106 1v182" stroke="#cbd5e1" strokeDasharray="3 4" />
        <path d="M324 1v182" stroke="#cbd5e1" strokeDasharray="3 4" />
        <path d="M1 56h530M1 110h530M1 164h530" stroke="#f8fafc" />
        <path
          d="M20 148C53 144 82 139 106 126c21-11 47-9 74 4 41 20 89 30 129 2 15-11 22-35 24-48 5 27 28 32 73 26 44-6 78-19 106-20"
          fill="none"
          stroke="#f97316"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.2"
        />
        <path
          d="M20 172c38-4 63-8 86-17 21-8 46-4 74 3 42 11 90 17 128-1 11-5 19-18 23-31 6 23 27 29 68 28 45 0 81-11 113-18"
          fill="none"
          stroke="#818cf8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <circle cx="323" cy="99" r="4.5" fill="#fff" stroke="#f97316" strokeWidth="2" />
        <circle cx="511" cy="92" r="3.8" fill="#fff" stroke="#f97316" strokeWidth="1.8" />
        <text x="111" y="13" fill="#94a3b8" fontSize="9.5">
          v2.1.0
        </text>
        <text x="329" y="13" fill="#94a3b8" fontSize="9.5">
          v2.1.1
        </text>
      </svg>

      <div className="chart-axis-labels chart-axis-labels-wide">
        <span>Week 1</span>
        <span>Week 2</span>
        <span>Week 3</span>
        <span>Week 4</span>
        <span>Today</span>
      </div>
    </div>
  )
}

function ResolutionVelocityChart() {
  return (
    <div className="velocity-chart">
      <svg aria-hidden="true" className="trend-chart-svg" viewBox="0 0 446 196">
        <path d="M0 49h446M0 98h446M0 147h446" stroke="#e5edf6" />
        <path
          d="M10 138c25 6 54 4 81-8 30-13 61-23 94-23 29 0 51 5 74 2 26-4 45-16 64-28 23-14 59-20 112-20"
          fill="none"
          stroke="#3b82f6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.4"
        />
        <path
          d="M9 160c26-5 52-11 79-15 33-5 65-4 97-2 26 2 46 5 65 3 28-3 56-9 84-12 37-4 69-2 106 1"
          fill="none"
          stroke="#818cf8"
          strokeDasharray="4 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <circle cx="210" cy="109" r="4" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
        <circle cx="433" cy="78" r="4.5" fill="#fff" stroke="#3b82f6" strokeWidth="2" />
      </svg>

      <div className="chart-axis-labels">
        <span>Week 1</span>
        <span>Week 2</span>
        <span>Week 3</span>
        <span>Week 4</span>
      </div>
    </div>
  )
}

export default App
