export type NavItem = {
  id: string
  label: string
  path: string
  locked?: boolean
}

export type NavGroup = {
  id: string
  title: string
  subtitle?: string
  items: NavItem[]
}

export const homeItem: NavItem = { id: 'home', label: 'Home', path: '/' }

export const navGroups: NavGroup[] = [
  {
    id: 'exposure',
    title: 'Exposure Posture',
    subtitle: 'Exposure Posture',
    items: [
      { id: 'exposure-summary', label: 'Exposure Posture Summary', path: '/exposure/summary' },
      { id: 'active-validation-summary', label: 'Active Validation Summary', path: '/exposure/active-validation' },
      { id: 'risk-decision-summary', label: 'Risk Decision Summary', path: '/exposure/risk-decision' },
      { id: 'compliance-readiness', label: 'Compliance Readiness Snapshot', path: '/exposure/compliance' },
      { id: 'supply-chain-governance', label: 'Supply Chain Governance', path: '/exposure/supply-chain' },
      { id: 'global-sbom-summary', label: 'Global SBOM Summary', path: '/exposure/sbom' },
    ],
  },
  {
    id: 'validations',
    title: 'Validations',
    subtitle: 'Monitor (Genesis)',
    items: [
      { id: 'validation-runs', label: 'Validation Runs', path: '/validations/runs' },
      { id: 'validation-scheduled', label: 'Scheduled', path: '/validations/scheduled' },
      { id: 'validated-findings', label: 'Validated Findings', path: '/validations/findings' },
      { id: 'blocked-policy', label: 'Blocked / Waiting (Policy)', path: '/validations/blocked' },
    ],
  },
  {
    id: 'detect',
    title: 'Detect (Codefabrics)',
    subtitle: 'Codefabrics',
    items: [
      { id: 'application-findings', label: 'Application & Supply Chain', path: '/detect/findings/sca' },
      { id: 'all-signals', label: 'All Signals', path: '/detect/signals' },
      { id: 'asset-coverage', label: 'Asset Coverage', path: '/detect/coverage' },
      { id: 'discovery-runs', label: 'Discovery Runs', path: '/detect/discovery' },
      { id: 'integrations', label: 'Integrations', path: '/detect/integrations' },
      { id: 'byos', label: 'BYOS · Ingest History', path: '/detect/byos' },
      { id: 'asset-inventory', label: 'Asset Inventory', path: '/detect/inventory' },
    ],
  },
  {
    id: 'monitor',
    title: 'Monitor (Genesis)',
    subtitle: 'Genesis',
    items: [
      { id: 'trends-drift', label: 'Trends & Drift', path: '/monitor/trends' },
      { id: 'alerts', label: 'Alerts', path: '/monitor/alerts' },
      { id: 'scenario-library', label: 'Scenario Library', path: '/monitor/scenarios' },
    ],
  },
  {
    id: 'decide',
    title: 'Decide',
    subtitle: 'Decisions',
    items: [
      { id: 'risk-decisions', label: 'Risk Decisions', path: '/decide/risk' },
      { id: 'approvals', label: 'Approvals & Requests', path: '/decide/approvals' },
      { id: 'remediation', label: 'Remediation Management', path: '/decide/remediation' },
      { id: 'hay-ai', label: 'Hay AI', path: '/decide/hay-ai' },
    ],
  },
  {
    id: 'codefabrics',
    title: 'Codefabrics',
    subtitle: 'Governance',
    items: [
      { id: 'organizations', label: 'Organizations', path: '/codefabrics/organizations' },
      { id: 'policies', label: 'Policies', path: '/codefabrics/policies' },
    ],
  },
  {
    id: 'report',
    title: 'Report',
    subtitle: 'Exports',
    items: [
      { id: 'executive-report', label: 'Executive Report', path: '/report/executive' },
      { id: 'technical-report', label: 'Technical Report', path: '/report/technical' },
      { id: 'supply-chain-report', label: 'Supply Chain Reports', path: '/report/supply-chain' },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    items: [{ id: 'profile', label: 'Profile', path: '/account/profile' }],
  },
  {
    id: 'notifications',
    title: 'Notifications',
    items: [{ id: 'notifications', label: 'Notifications', path: '/account/notifications' }],
  },
]

export type PortalKey = 'user' | 'admin' | 'auditor'

export const portals: Array<{ key: PortalKey; label: string; icon: 'users' | 'shield' | 'audit'; locked: boolean }> = [
  { key: 'user', label: 'User Portal', icon: 'users', locked: false },
  { key: 'admin', label: 'Admin Portal', icon: 'shield', locked: true },
  { key: 'auditor', label: 'Auditor Portal', icon: 'audit', locked: true },
]

export function breadcrumbFor(path: string): { group?: string; item?: string; trail?: string[] } {
  if (path === '/' || path === '') return { group: 'Home' }
  if (path.startsWith('/detect/findings')) {
    return {
      group: 'Detect',
      item: 'Application and Supply Chain',
      trail: ['Detect', 'Exposure Signals', 'Application and Supply Chain', 'Results'],
    }
  }
  if (path === '/detect/coverage') {
    return { group: 'Detect', item: 'Asset Coverage', trail: ['Detect', 'Exposure Signals', 'Asset Coverage'] }
  }
  if (path === '/detect/discovery') {
    return { group: 'Detect', item: 'Discovery Runs', trail: ['Detect', 'Discovery Runs', 'Discovery Runs'] }
  }
  if (path === '/detect/integrations') {
    return { group: 'Detect', item: 'Integrations', trail: ['Detect', 'Exposure Signals', 'Integrations'] }
  }
  if (path === '/detect/byos') {
    return { group: 'Detect', item: 'Ingest History', trail: ['Detect', 'Exposure Signals', 'Ingest History'] }
  }
  for (const group of navGroups) {
    const match = group.items.find((i) => i.path === path)
    if (match) return { group: group.title, item: match.label }
  }
  if (path.startsWith('/detect/')) return { group: 'Detect (Codefabrics)' }
  return { group: 'Home' }
}
