import type { HomeSvgIcon } from './icons'
import {
  BrowsersIcon,
  BugIcon,
  CloudCheckIcon,
  DatabaseLgIcon,
  GearIcon,
  GlobeLinkIcon,
  GlobeWestIcon,
  HeadCircuitIcon,
  InternetIcon,
  KeyLockIcon,
  ListChecksIcon,
  MagicWandIcon,
  ShieldDotIcon,
  ShieldStarIcon,
  StepsIcon,
  WarningCircleIcon,
  WrenchIcon,
} from './icons'

export type StatusTone = 'green' | 'amber' | 'blue'

export type StatusCardData = {
  id: string
  label: string
  value: string
  state: string
  tone: StatusTone
}

export type InsightData = {
  id: string
  title: string
  body: string
  icon: HomeSvgIcon
}

export type TrendBar = {
  label: string
  delta: string
  deltaTone: 'green' | 'red'
  pct: number
  color: string
}

export type AssetRow = {
  label: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  icon: HomeSvgIcon
}

export type IntegrationTone = 'connected' | 'partial'

export type IntegrationData = {
  label: string
  status: string
  tone: IntegrationTone
}

export type AttackStage = {
  id: string
  label: string
  icon: HomeSvgIcon
  accent?: boolean
}

export type RiskyAsset = {
  asset: string
  env: string
  envScore: string
  drivers: string
}

export type CoverageIssue = {
  id: string
  title: string
  impact: string
  chips: Array<{ icon: '●' | '✗' | '✓' | '◎'; label: string; tone: 'red' | 'slate' | 'green' }>
}

export type RemediationTile = {
  id: string
  tag: string
  title: string
  impact: string
  icon: HomeSvgIcon
}

export type HealthService = {
  id: string
  label: string
  state: string
  tone: StatusTone
}

export type CommandAction = {
  id: string
  symbol: string
  label: string
}

export const statusCards: StatusCardData[] = [
  { id: 'control', label: 'Control Engine', value: 'Active', state: 'Running', tone: 'green' },
  { id: 'detection', label: 'Detection Sync', value: 'Active', state: 'Connected', tone: 'green' },
  { id: 'path', label: 'Path Analyzer', value: 'Validating', state: 'Processing', tone: 'amber' },
  { id: 'hay', label: 'Hay AI', value: 'Online', state: 'Listening', tone: 'green' },
]

export const healthServices: HealthService[] = [
  { id: 'health-control', label: 'Control Engine', state: 'ACTIVE', tone: 'green' },
  { id: 'health-detection', label: 'Detection Sync', state: 'CONNECTED', tone: 'green' },
  { id: 'health-path', label: 'Path Analyzer', state: 'VALIDATING', tone: 'amber' },
  { id: 'health-hay', label: 'Hay AI', state: 'ONLINE', tone: 'green' },
  { id: 'health-threat', label: 'Threat Intel', state: 'STREAMING', tone: 'blue' },
  { id: 'health-compliance', label: 'Compliance Hub', state: 'NOMINAL', tone: 'green' },
]

export const insights: InsightData[] = [
  {
    id: 'exposed',
    title: 'Are we exposed?',
    body: 'Yes. 14 net-new risk vectors detected. Public VPN Hub is currently unpatched.',
    icon: WarningCircleIcon,
  },
  {
    id: 'defenses',
    title: 'Do our defenses work?',
    body: 'Partially. Control validation at 98%, but EDR drift detected in EMEA.',
    icon: ShieldDotIcon,
  },
  {
    id: 'exploit',
    title: 'Are attackers able to exploit us?',
    body: 'Likely. 3 critical attack paths confirmed to sensitive DB clusters.',
    icon: BugIcon,
  },
  {
    id: 'focus',
    title: 'Where should we focus first?',
    body: "Remediate 'shop.example.com' attack path and isolate vulnerable DB Cluster.",
    icon: StepsIcon,
  },
]

export const trendBars: TrendBar[] = [
  { label: 'Exposure (Exploitable Vulnerabilities)', delta: '↓ 15%', deltaTone: 'green', pct: 75, color: '#ff383c' },
  { label: 'Control Effectiveness (% Blocked)', delta: '↑ 8%', deltaTone: 'green', pct: 55, color: '#f15e00' },
  { label: 'Detection Coverage (% Detected)', delta: '↑ 4%', deltaTone: 'green', pct: 88, color: '#41c057' },
]

export const assetRows: AssetRow[] = [
  { label: 'API Services', severity: 'CRITICAL', icon: GlobeWestIcon },
  { label: 'Web Applications', severity: 'HIGH', icon: BrowsersIcon },
  { label: 'Cloud Infrastructure', severity: 'MEDIUM', icon: CloudCheckIcon },
  { label: 'AI/ML Models', severity: 'LOW', icon: HeadCircuitIcon },
]

export const integrations: IntegrationData[] = [
  { label: 'WAF', status: 'CONNECTED', tone: 'connected' },
  { label: 'SIEM', status: 'PARTIAL', tone: 'partial' },
  { label: 'EDR', status: 'CONNECTED', tone: 'connected' },
  { label: 'Cloud Logs', status: 'CONNECTED', tone: 'connected' },
]

export const attackStages: AttackStage[] = [
  { id: 's1', label: 'Internet', icon: InternetIcon },
  { id: 's2', label: 'shop.example.com', icon: GlobeLinkIcon },
  { id: 's3', label: 'payments-api', icon: GearIcon },
  { id: 's4', label: 'IAM Role', icon: KeyLockIcon },
  { id: 's5', label: 'Payments Database', icon: DatabaseLgIcon, accent: true },
]

export const riskyAssets: RiskyAsset[] = [
  { asset: 'payments-api', env: 'Production (AWS)', envScore: '942', drivers: 'SQLi, Over-privileged IAM' },
  { asset: 'vpn-edge-01', env: 'External Gateway', envScore: '815', drivers: 'Outdated OS, Exploit avail.' },
  { asset: 'customer-db-clust', env: 'Internal Data', envScore: '780', drivers: 'Public Exposure, Drift' },
]

export const coverageIssues: CoverageIssue[] = [
  {
    id: 'sql',
    title: 'SQL INJECTION — PAYMENTS-API',
    impact: 'Impact: Full Database Compromise',
    chips: [
      { icon: '●', label: 'Exploitable', tone: 'red' },
      { icon: '✗', label: 'Control Failed', tone: 'red' },
      { icon: '◎', label: 'Detection Missing', tone: 'slate' },
    ],
  },
  {
    id: 'cred',
    title: 'CREDENTIAL LEAK — DEV VPC',
    impact: 'Impact: Lateral Movement to Prod',
    chips: [
      { icon: '●', label: 'Exploitable', tone: 'red' },
      { icon: '✓', label: 'Control Active', tone: 'green' },
      { icon: '◎', label: 'Detection Missing', tone: 'slate' },
    ],
  },
]

export const remediationTiles: RemediationTile[] = [
  { id: 'r1', tag: 'AUTOMATION READY', title: 'CVE-2023-4521 Hotpatch', impact: 'Impact: 142 Assets', icon: MagicWandIcon },
  { id: 'r2', tag: 'POLICY DRIFT', title: 'Re-align S3 Buckets', impact: 'Impact: 12 Buckets', icon: ListChecksIcon },
  { id: 'r3', tag: 'IAM VALIDATION', title: 'Revoke Shadow Admins', impact: 'Impact: 4 Identity Roots', icon: ShieldStarIcon },
  { id: 'r4', tag: 'SEGMENT REPAIR', title: 'Isolate Dev VPC', impact: 'Impact: Risk Score -40', icon: WrenchIcon },
]

export const commandActions: CommandAction[] = [
  { id: 'cmd-remediate', symbol: '⚡', label: 'Remediate top 3 paths' },
  { id: 'cmd-simulate', symbol: '◎', label: 'Simulate attack on shop.example.com' },
  { id: 'cmd-briefing', symbol: '✦', label: 'Draft CISO briefing' },
  { id: 'cmd-sync', symbol: '⇄', label: 'Sync with Jira · Slack' },
]
