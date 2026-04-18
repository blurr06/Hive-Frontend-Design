import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DangerIcon,
  DocumentIcon,
  ExportIcon,
  ExternalLinkIcon,
  MoreIcon,
  RoutingIcon,
  SearchIcon,
  ShieldTickIcon,
  SparklesIcon,
  WarningIcon,
  CheckIcon,
  InfoIcon,
} from '../lib/icons'

/* =====================================================================
 * Application & Supply Chain Findings — 1:1 with Figma node 61:5079
 * ===================================================================== */

type FindingKind = 'sca' | 'iac' | 'secrets' | 'containers' | 'ai-ml'
type Severity = 'Critical' | 'High' | 'Medium' | 'Low'
type Status = 'Open' | 'In Progress' | 'Ignored' | 'Resolved'
type Reachability = 'Reachable' | 'Not in path' | 'Unknown' | 'Indirect'
type ExploitMaturity = 'Exploit Available' | 'PoC Validated' | 'No exploit' | 'Proof-of-concept'

type BaseFinding = {
  id: string
  severity: Severity
  status: Status
  confidence: number
  env: 'prod' | 'staging' | 'dev' | 'test'
  repo: string
  fixAvailable: boolean
}

type ScaRow = BaseFinding & {
  kind: 'sca'
  title: string
  branch: string
  pkg: string
  version: string
  cve: string
  reachability: Reachability
  epss: number
  exploitMaturity: ExploitMaturity
}

type IacRow = BaseFinding & {
  kind: 'iac'
  title: string
  resource: string
  provider: 'AWS' | 'GCP' | 'Azure' | 'Kubernetes'
  ruleId: string
  framework: 'CIS' | 'NIST 800-53' | 'PCI-DSS' | 'SOC 2'
}

type SecretRow = BaseFinding & {
  kind: 'secrets'
  title: string
  type: 'AWS Key' | 'GitHub Token' | 'Slack Webhook' | 'Private Key' | 'Database URL' | 'Stripe Key'
  file: string
  leakWindow: string
  exposure: 'Public' | 'Private' | 'Archived'
}

type ContainerRow = BaseFinding & {
  kind: 'containers'
  title: string
  image: string
  layer: string
  cve: string
  reachability: Reachability
  epss: number
  exploitMaturity: ExploitMaturity
}

type AiMlRow = BaseFinding & {
  kind: 'ai-ml'
  title: string
  asset: string
  category: 'Prompt Injection' | 'Data Poisoning' | 'Model Extraction' | 'Insecure Plugin' | 'Training Data Leak' | 'Model Hallucination'
  owasp: 'LLM01' | 'LLM02' | 'LLM03' | 'LLM04' | 'LLM06' | 'LLM07'
}

type AnyRow = ScaRow | IacRow | SecretRow | ContainerRow | AiMlRow

/* --------------------- Sample data (Figma + supporting rows) --------------------- */

const scaRows: ScaRow[] = [
  { kind: 'sca', id: 'HAY-SCA-1', severity: 'Critical', status: 'Open', env: 'prod', confidence: 95, fixAvailable: true, repo: 'sca-backend-service', branch: 'main', title: 'Prototype Pollution in lodash', pkg: 'lodash', version: 'v4.17.15', cve: 'CVE-2019-10744', reachability: 'Reachable', epss: 72, exploitMaturity: 'Exploit Available' },
  { kind: 'sca', id: 'HAY-SCA-2', severity: 'High', status: 'In Progress', env: 'staging', confidence: 70, fixAvailable: true, repo: 'hayrok-ui', branch: 'production', title: 'Regular Expression Denial of Service (ReDoS)', pkg: 'moment', version: 'v2.24.0', cve: 'CVE-2022-24785', reachability: 'Not in path', epss: 24, exploitMaturity: 'PoC Validated' },
  { kind: 'sca', id: 'HAY-SCA-3', severity: 'High', status: 'Open', env: 'staging', confidence: 85, fixAvailable: true, repo: 'auth-gateway', branch: 'staging', title: 'Deserialization of Untrusted Data', pkg: 'jackson-databind', version: 'v2.9.8', cve: 'CVE-2019-14379', reachability: 'Reachable', epss: 50, exploitMaturity: 'Proof-of-concept' },
  { kind: 'sca', id: 'HAY-SCA-4', severity: 'Medium', status: 'Ignored', env: 'prod', confidence: 45, fixAvailable: false, repo: 'customer-api', branch: 'production', title: 'Insecure Direct Object Reference', pkg: 'spring-web', version: 'v5.3.18', cve: 'CVE-2022-22965', reachability: 'Unknown', epss: 60, exploitMaturity: 'Exploit Available' },
  { kind: 'sca', id: 'HAY-SCA-5', severity: 'Low', status: 'Resolved', env: 'test', confidence: 30, fixAvailable: true, repo: 'internal-docs', branch: 'test', title: 'XSS in markdown-it', pkg: 'markdown-it', version: 'v12.0.0', cve: 'CVE-2021-21312', reachability: 'Not in path', epss: 30, exploitMaturity: 'PoC Validated' },
  { kind: 'sca', id: 'HAY-SCA-6', severity: 'Critical', status: 'Open', env: 'prod', confidence: 92, fixAvailable: true, repo: 'payments-gateway', branch: 'release/4.2', title: 'Remote Code Execution in spring-core', pkg: 'spring-core', version: 'v5.2.3', cve: 'CVE-2022-22965', reachability: 'Reachable', epss: 97, exploitMaturity: 'Exploit Available' },
  { kind: 'sca', id: 'HAY-SCA-7', severity: 'High', status: 'In Progress', env: 'prod', confidence: 78, fixAvailable: true, repo: 'analytics-pipeline', branch: 'main', title: 'Path Traversal in tar-fs', pkg: 'tar-fs', version: 'v2.1.1', cve: 'CVE-2024-39332', reachability: 'Indirect', epss: 41, exploitMaturity: 'PoC Validated' },
  { kind: 'sca', id: 'HAY-SCA-8', severity: 'Medium', status: 'Open', env: 'prod', confidence: 54, fixAvailable: false, repo: 'auth-service', branch: 'main', title: 'Prototype Pollution in minimist', pkg: 'minimist', version: 'v1.2.5', cve: 'CVE-2021-44906', reachability: 'Not in path', epss: 9, exploitMaturity: 'PoC Validated' },
  { kind: 'sca', id: 'HAY-SCA-9', severity: 'Critical', status: 'Resolved', env: 'prod', confidence: 99, fixAvailable: true, repo: 'edge-proxy', branch: 'main', title: 'Log4Shell (JNDI Lookup)', pkg: 'log4j-core', version: 'v2.14.1', cve: 'CVE-2021-44228', reachability: 'Reachable', epss: 99, exploitMaturity: 'Exploit Available' },
  { kind: 'sca', id: 'HAY-SCA-10', severity: 'High', status: 'In Progress', env: 'prod', confidence: 88, fixAvailable: true, repo: 'checkout-web', branch: 'main', title: 'XML External Entity (XXE) in xmldom', pkg: 'xmldom', version: 'v0.6.0', cve: 'CVE-2022-39353', reachability: 'Reachable', epss: 38, exploitMaturity: 'PoC Validated' },
]

const iacRows: IacRow[] = [
  { kind: 'iac', id: 'HAY-IAC-1', severity: 'Critical', status: 'Open', env: 'prod', confidence: 94, fixAvailable: true, repo: 'infra-terraform', title: 'S3 bucket allows public read access', resource: 'aws_s3_bucket.analytics_exports', provider: 'AWS', ruleId: 'CKV_AWS_20', framework: 'CIS' },
  { kind: 'iac', id: 'HAY-IAC-2', severity: 'High', status: 'In Progress', env: 'prod', confidence: 88, fixAvailable: true, repo: 'platform-helm', title: 'Security Group allows 0.0.0.0/0 on port 22', resource: 'aws_security_group.bastion', provider: 'AWS', ruleId: 'CKV_AWS_24', framework: 'NIST 800-53' },
  { kind: 'iac', id: 'HAY-IAC-3', severity: 'High', status: 'Open', env: 'prod', confidence: 79, fixAvailable: true, repo: 'infra-terraform', title: 'KMS key rotation disabled', resource: 'aws_kms_key.payments', provider: 'AWS', ruleId: 'CKV_AWS_7', framework: 'PCI-DSS' },
  { kind: 'iac', id: 'HAY-IAC-4', severity: 'Medium', status: 'Open', env: 'prod', confidence: 62, fixAvailable: true, repo: 'platform-helm', title: 'Container running as root', resource: 'Deployment/identity-broker', provider: 'Kubernetes', ruleId: 'CKV_K8S_22', framework: 'CIS' },
  { kind: 'iac', id: 'HAY-IAC-5', severity: 'Critical', status: 'Open', env: 'prod', confidence: 97, fixAvailable: true, repo: 'infra-terraform', title: 'RDS instance not encrypted at rest', resource: 'aws_db_instance.orders', provider: 'AWS', ruleId: 'CKV_AWS_16', framework: 'PCI-DSS' },
  { kind: 'iac', id: 'HAY-IAC-6', severity: 'Medium', status: 'In Progress', env: 'staging', confidence: 54, fixAvailable: true, repo: 'gcp-terraform', title: 'Cloud SQL DB has public IP', resource: 'google_sql_database_instance.staging', provider: 'GCP', ruleId: 'CKV_GCP_11', framework: 'SOC 2' },
  { kind: 'iac', id: 'HAY-IAC-7', severity: 'High', status: 'Open', env: 'prod', confidence: 71, fixAvailable: true, repo: 'azure-bicep', title: 'Storage account allows plaintext transfer', resource: 'storage.orders_archive', provider: 'Azure', ruleId: 'CKV_AZURE_3', framework: 'SOC 2' },
  { kind: 'iac', id: 'HAY-IAC-8', severity: 'Low', status: 'Ignored', env: 'dev', confidence: 28, fixAvailable: false, repo: 'platform-helm', title: 'Pod missing readiness probe', resource: 'Deployment/edge-proxy', provider: 'Kubernetes', ruleId: 'CKV_K8S_9', framework: 'CIS' },
  { kind: 'iac', id: 'HAY-IAC-9', severity: 'High', status: 'Open', env: 'prod', confidence: 84, fixAvailable: true, repo: 'infra-terraform', title: 'IAM policy grants *:* on all resources', resource: 'aws_iam_policy.ops_admin', provider: 'AWS', ruleId: 'CKV_AWS_40', framework: 'NIST 800-53' },
  { kind: 'iac', id: 'HAY-IAC-10', severity: 'Medium', status: 'Open', env: 'prod', confidence: 58, fixAvailable: true, repo: 'platform-helm', title: 'Ingress exposes dashboard without auth', resource: 'Ingress/monitoring-grafana', provider: 'Kubernetes', ruleId: 'CKV_K8S_21', framework: 'SOC 2' },
]

const secretRows: SecretRow[] = [
  { kind: 'secrets', id: 'HAY-SEC-1', severity: 'Critical', status: 'Open', env: 'prod', confidence: 98, fixAvailable: true, repo: 'payments-gateway', title: 'AWS access key committed to main', type: 'AWS Key', file: '.circleci/config.yml', leakWindow: '41 min', exposure: 'Public' },
  { kind: 'secrets', id: 'HAY-SEC-2', severity: 'Critical', status: 'In Progress', env: 'prod', confidence: 96, fixAvailable: true, repo: 'orders-api', title: 'Stripe live secret in env sample', type: 'Stripe Key', file: '.env.sample', leakWindow: '2h 14m', exposure: 'Public' },
  { kind: 'secrets', id: 'HAY-SEC-3', severity: 'High', status: 'Open', env: 'prod', confidence: 82, fixAvailable: true, repo: 'identity-broker', title: 'Database connection string in docker-compose', type: 'Database URL', file: 'docker-compose.prod.yml', leakWindow: '6h 05m', exposure: 'Private' },
  { kind: 'secrets', id: 'HAY-SEC-4', severity: 'High', status: 'Open', env: 'prod', confidence: 68, fixAvailable: true, repo: 'checkout-web', title: 'GitHub fine-grained PAT in README', type: 'GitHub Token', file: 'README.md', leakWindow: '18 min', exposure: 'Public' },
  { kind: 'secrets', id: 'HAY-SEC-5', severity: 'Medium', status: 'Resolved', env: 'staging', confidence: 50, fixAvailable: true, repo: 'analytics-pipeline', title: 'Slack webhook in CI logs', type: 'Slack Webhook', file: '.github/workflows/deploy.yml', leakWindow: '32 min', exposure: 'Archived' },
]

const containerRows: ContainerRow[] = [
  { kind: 'containers', id: 'HAY-CON-1', severity: 'Critical', status: 'Open', env: 'prod', confidence: 93, fixAvailable: true, repo: 'payments-gateway', title: 'OpenSSL heap buffer overflow (PunyCode)', image: 'payments-gateway:1.28.4', layer: 'base · debian-bullseye', cve: 'CVE-2022-3602', reachability: 'Reachable', epss: 81, exploitMaturity: 'Exploit Available' },
  { kind: 'containers', id: 'HAY-CON-2', severity: 'Critical', status: 'In Progress', env: 'prod', confidence: 90, fixAvailable: true, repo: 'auth-service', title: 'glibc getaddrinfo buffer overflow', image: 'auth-service:2.14.0', layer: 'base · alpine-3.18', cve: 'CVE-2023-4911', reachability: 'Reachable', epss: 94, exploitMaturity: 'Exploit Available' },
  { kind: 'containers', id: 'HAY-CON-3', severity: 'High', status: 'Open', env: 'prod', confidence: 76, fixAvailable: true, repo: 'orders-api', title: 'curl SOCKS5 heap buffer overflow', image: 'orders-api:4.0.1', layer: 'runtime · curl-7.68', cve: 'CVE-2023-38545', reachability: 'Not in path', epss: 67, exploitMaturity: 'PoC Validated' },
  { kind: 'containers', id: 'HAY-CON-4', severity: 'High', status: 'Open', env: 'prod', confidence: 64, fixAvailable: true, repo: 'analytics-pipeline', title: 'zlib double-free in inflate', image: 'analytics-pipeline:3.7.2', layer: 'base · ubuntu-22.04', cve: 'CVE-2022-37434', reachability: 'Unknown', epss: 32, exploitMaturity: 'PoC Validated' },
  { kind: 'containers', id: 'HAY-CON-5', severity: 'Medium', status: 'Ignored', env: 'staging', confidence: 38, fixAvailable: false, repo: 'pricing-engine', title: 'libxml2 use-after-free', image: 'pricing-engine:0.9.4', layer: 'runtime · libxml2-2.9', cve: 'CVE-2022-29824', reachability: 'Not in path', epss: 11, exploitMaturity: 'No exploit' },
]

const aiMlRows: AiMlRow[] = [
  { kind: 'ai-ml', id: 'HAY-AIM-1', severity: 'Critical', status: 'Open', env: 'prod', confidence: 95, fixAvailable: true, repo: 'customer-chatbot', title: 'Indirect prompt injection via PDF ingestion', asset: 'hay-gpt-4o · embeddings-v3', category: 'Prompt Injection', owasp: 'LLM01' },
  { kind: 'ai-ml', id: 'HAY-AIM-2', severity: 'High', status: 'In Progress', env: 'prod', confidence: 80, fixAvailable: true, repo: 'support-agent', title: 'Training corpus contaminated (12 poisoned docs)', asset: 'fine-tune / support-v4', category: 'Data Poisoning', owasp: 'LLM03' },
  { kind: 'ai-ml', id: 'HAY-AIM-3', severity: 'High', status: 'Open', env: 'prod', confidence: 74, fixAvailable: true, repo: 'risk-copilot', title: 'Model extraction via high-frequency API queries', asset: 'hay-gpt-4o · prod-endpoint', category: 'Model Extraction', owasp: 'LLM04' },
  { kind: 'ai-ml', id: 'HAY-AIM-4', severity: 'Critical', status: 'Open', env: 'prod', confidence: 92, fixAvailable: true, repo: 'customer-chatbot', title: 'Plugin loads unvalidated URL content', asset: 'plugin / browse-tool', category: 'Insecure Plugin', owasp: 'LLM07' },
  { kind: 'ai-ml', id: 'HAY-AIM-5', severity: 'Medium', status: 'In Progress', env: 'staging', confidence: 52, fixAvailable: true, repo: 'content-qa', title: 'Hallucinated compliance answer in 4% of evals', asset: 'hay-gpt-mini · qa-harness', category: 'Model Hallucination', owasp: 'LLM06' },
]

/* --------------------- Registry --------------------- */

const tabMeta: Record<FindingKind, { label: string; total: number; rows: AnyRow[] }> = {
  sca: { label: 'SCA', total: 1240, rows: scaRows },
  iac: { label: 'IaC', total: 612, rows: iacRows },
  secrets: { label: 'Secrets', total: 184, rows: secretRows },
  containers: { label: 'Containers & Images', total: 947, rows: containerRows },
  'ai-ml': { label: 'AI/ML/LLM', total: 96, rows: aiMlRows },
}

const kindSummary: Record<
  FindingKind,
  { total: string; criticalHigh: string; likelyExploitable: string; newItems: string; validationCandidates: string }
> = {
  sca: { total: '1,240', criticalHigh: '450', likelyExploitable: '120', newItems: '35', validationCandidates: '12' },
  iac: { total: '612', criticalHigh: '187', likelyExploitable: '54', newItems: '19', validationCandidates: '7' },
  secrets: { total: '184', criticalHigh: '78', likelyExploitable: '41', newItems: '11', validationCandidates: '6' },
  containers: { total: '947', criticalHigh: '312', likelyExploitable: '88', newItems: '24', validationCandidates: '9' },
  'ai-ml': { total: '96', criticalHigh: '34', likelyExploitable: '12', newItems: '6', validationCandidates: '4' },
}

/* --------------------- FilterChip with active-count + close --------------------- */

type FilterOption = { value: string; label: string }

function FilterChip({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: FilterOption[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const handle = (e: MouseEvent) => {
      if (!ref.current) return
      if (!ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [open])

  const toggle = (v: string) => {
    if (value.includes(v)) onChange(value.filter((x) => x !== v))
    else onChange([...value, v])
  }

  const active = value.length > 0
  const displayLabel = active ? `${label} (${value.length})` : label

  return (
    <div className={`filter-chip-wrap ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className={`filter-chip ${active ? 'is-active' : ''}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{displayLabel}</span>
        {active ? (
          <span
            role="button"
            tabIndex={0}
            aria-label={`Clear ${label}`}
            className="filter-chip-clear"
            onClick={(e) => {
              e.stopPropagation()
              onChange([])
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation()
                onChange([])
              }
            }}
          >
            <CloseIcon />
          </span>
        ) : (
          <ChevronDownIcon />
        )}
      </button>
      {open ? (
        <div className="filter-chip-menu" role="listbox">
          {options.map((opt) => {
            const checked = value.includes(opt.value)
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={checked}
                className={`filter-chip-option ${checked ? 'is-checked' : ''}`}
                onClick={() => toggle(opt.value)}
              >
                <span className="filter-chip-box">{checked ? <span /> : null}</span>
                <span>{opt.label}</span>
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

/* --------------------- Cell helpers --------------------- */

function ReachabilityCell({ value }: { value: Reachability }) {
  const tone =
    value === 'Reachable' ? 'red' : value === 'Not in path' ? 'slate' : value === 'Unknown' ? 'amber' : 'amber'
  return (
    <span className={`reach-pill is-${tone}`}>
      <span className="reach-dot" />
      {value}
    </span>
  )
}

function EpssCell({ score }: { score: number }) {
  return <span className="epss-value">{score}%</span>
}

function ExploitMaturityCell({ value }: { value: ExploitMaturity }) {
  let tone: 'red' | 'amber' | 'slate' = 'slate'
  let Icon = ShieldTickIcon
  if (value === 'Exploit Available') {
    tone = 'red'
    Icon = DangerIcon
  } else if (value === 'PoC Validated') {
    tone = 'amber'
    Icon = ShieldTickIcon
  } else if (value === 'Proof-of-concept') {
    tone = 'amber'
    Icon = RoutingIcon
  } else {
    tone = 'slate'
    Icon = ShieldTickIcon
  }
  return (
    <span className={`maturity-cell is-${tone}`}>
      <Icon />
      <span>{value}</span>
    </span>
  )
}

function SeverityPill({ value }: { value: Severity }) {
  return <span className={`severity-pill is-${value.toLowerCase()}`}>{value}</span>
}

function ConfidenceCell({ value }: { value: number }) {
  const tone = value >= 75 ? 'red' : value >= 50 ? 'amber' : value >= 30 ? 'blue' : 'slate'
  return (
    <span className={`confidence-cell is-${tone}`}>
      <span className="confidence-track">
        <span className="confidence-fill" style={{ width: `${Math.max(8, value)}%` }} />
      </span>
      <em>{value}%</em>
    </span>
  )
}

function StatusCell({ value }: { value: Status }) {
  const tone = value === 'Open' ? 'red' : value === 'In Progress' ? 'amber' : value === 'Ignored' ? 'slate' : 'green'
  if (value === 'Resolved') {
    return (
      <span className={`status-cell is-${tone}`}>
        <CheckIcon />
        <span>{value}</span>
      </span>
    )
  }
  return (
    <span className={`status-cell is-${tone}`}>
      <span className="status-dot" />
      <span>{value}</span>
    </span>
  )
}

function CveLink({ cve, onClick }: { cve: string; onClick: () => void }) {
  return (
    <button type="button" className="cve-link" onClick={onClick}>
      <span>{cve}</span>
      <ExternalLinkIcon />
    </button>
  )
}

function FindingTitleCell({ title, repo, branch }: { title: string; repo: string; branch: string }) {
  return (
    <div className="finding-cell">
      <strong>{title}</strong>
      <span className="finding-sub">
        {repo} <span className="finding-dot">•</span> {branch}
      </span>
    </div>
  )
}

function PackageCell({ name, version }: { name: string; version: string }) {
  return (
    <div className="package-cell">
      <strong>{name}</strong>
      <span>{version}</span>
    </div>
  )
}

/* --------------------- Column configs --------------------- */

type Column = {
  key: string
  label: string
  render: (row: AnyRow, ctx: { show: (m: string) => void }) => ReactNode
}

const columnsByKind: Record<FindingKind, Column[]> = {
  sca: [
    {
      key: 'finding',
      label: 'Finding',
      render: (r) => {
        const row = r as ScaRow
        return <FindingTitleCell title={row.title} repo={row.repo} branch={row.branch} />
      },
    },
    {
      key: 'package',
      label: 'Package',
      render: (r) => <PackageCell name={(r as ScaRow).pkg} version={(r as ScaRow).version} />,
    },
    {
      key: 'cve',
      label: 'CVE',
      render: (r, { show }) => <CveLink cve={(r as ScaRow).cve} onClick={() => show(`Opening ${(r as ScaRow).cve}…`)} />,
    },
    { key: 'reach', label: 'Reachability', render: (r) => <ReachabilityCell value={(r as ScaRow).reachability} /> },
    { key: 'epss', label: 'EPSS Score', render: (r) => <EpssCell score={(r as ScaRow).epss} /> },
    { key: 'exploit', label: 'Exploit Maturity', render: (r) => <ExploitMaturityCell value={(r as ScaRow).exploitMaturity} /> },
    { key: 'severity', label: 'Severity', render: (r) => <SeverityPill value={r.severity} /> },
    { key: 'confidence', label: 'Confidence', render: (r) => <ConfidenceCell value={r.confidence} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusCell value={r.status} /> },
  ],
  iac: [
    {
      key: 'finding',
      label: 'Finding',
      render: (r) => {
        const row = r as IacRow
        return <FindingTitleCell title={row.title} repo={row.repo} branch={row.env} />
      },
    },
    {
      key: 'resource',
      label: 'Resource',
      render: (r) => <PackageCell name={(r as IacRow).resource} version={(r as IacRow).provider} />,
    },
    {
      key: 'rule',
      label: 'Rule ID',
      render: (r, { show }) => <CveLink cve={(r as IacRow).ruleId} onClick={() => show(`Opening ${(r as IacRow).ruleId}…`)} />,
    },
    {
      key: 'framework',
      label: 'Framework',
      render: (r) => (
        <span className="reach-pill is-slate">
          <span className="reach-dot" />
          {(r as IacRow).framework}
        </span>
      ),
    },
    { key: 'exploit', label: 'Impact', render: () => <ExploitMaturityCell value="PoC Validated" /> },
    { key: 'severity', label: 'Severity', render: (r) => <SeverityPill value={r.severity} /> },
    { key: 'confidence', label: 'Confidence', render: (r) => <ConfidenceCell value={r.confidence} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusCell value={r.status} /> },
  ],
  secrets: [
    {
      key: 'finding',
      label: 'Finding',
      render: (r) => {
        const row = r as SecretRow
        return <FindingTitleCell title={row.title} repo={row.repo} branch={row.env} />
      },
    },
    { key: 'type', label: 'Type', render: (r) => <PackageCell name={(r as SecretRow).type} version={(r as SecretRow).file} /> },
    { key: 'window', label: 'Leak Window', render: (r) => <span className="epss-value">{(r as SecretRow).leakWindow}</span> },
    {
      key: 'exposure',
      label: 'Exposure',
      render: (r) => {
        const row = r as SecretRow
        const tone = row.exposure === 'Public' ? 'red' : row.exposure === 'Private' ? 'amber' : 'slate'
        return (
          <span className={`reach-pill is-${tone}`}>
            <span className="reach-dot" />
            {row.exposure}
          </span>
        )
      },
    },
    { key: 'severity', label: 'Severity', render: (r) => <SeverityPill value={r.severity} /> },
    { key: 'confidence', label: 'Confidence', render: (r) => <ConfidenceCell value={r.confidence} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusCell value={r.status} /> },
  ],
  containers: [
    {
      key: 'finding',
      label: 'Finding',
      render: (r) => {
        const row = r as ContainerRow
        return <FindingTitleCell title={row.title} repo={row.repo} branch={row.env} />
      },
    },
    { key: 'image', label: 'Image', render: (r) => <PackageCell name={(r as ContainerRow).image} version={(r as ContainerRow).layer} /> },
    {
      key: 'cve',
      label: 'CVE',
      render: (r, { show }) => <CveLink cve={(r as ContainerRow).cve} onClick={() => show(`Opening ${(r as ContainerRow).cve}…`)} />,
    },
    { key: 'reach', label: 'Reachability', render: (r) => <ReachabilityCell value={(r as ContainerRow).reachability} /> },
    { key: 'epss', label: 'EPSS', render: (r) => <EpssCell score={(r as ContainerRow).epss} /> },
    { key: 'exploit', label: 'Exploit Maturity', render: (r) => <ExploitMaturityCell value={(r as ContainerRow).exploitMaturity} /> },
    { key: 'severity', label: 'Severity', render: (r) => <SeverityPill value={r.severity} /> },
    { key: 'confidence', label: 'Confidence', render: (r) => <ConfidenceCell value={r.confidence} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusCell value={r.status} /> },
  ],
  'ai-ml': [
    {
      key: 'finding',
      label: 'Finding',
      render: (r) => {
        const row = r as AiMlRow
        return <FindingTitleCell title={row.title} repo={row.repo} branch={row.env} />
      },
    },
    { key: 'asset', label: 'Model / Asset', render: (r) => <PackageCell name={(r as AiMlRow).asset} version={(r as AiMlRow).category} /> },
    {
      key: 'owasp',
      label: 'OWASP',
      render: (r, { show }) => <CveLink cve={(r as AiMlRow).owasp} onClick={() => show(`Opening ${(r as AiMlRow).owasp}…`)} />,
    },
    {
      key: 'category',
      label: 'Category',
      render: (r) => (
        <span className="reach-pill is-amber">
          <span className="reach-dot" />
          {(r as AiMlRow).category}
        </span>
      ),
    },
    { key: 'severity', label: 'Severity', render: (r) => <SeverityPill value={r.severity} /> },
    { key: 'confidence', label: 'Confidence', render: (r) => <ConfidenceCell value={r.confidence} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusCell value={r.status} /> },
  ],
}

/* --------------------- Summary chip --------------------- */

type ChipTone = 'neutral' | 'amber' | 'red' | 'blue' | 'green'

function SummaryChip({
  label,
  value,
  tone,
  icon,
}: {
  label: string
  value: string
  tone: ChipTone
  icon: ReactNode
}) {
  return (
    <div className={`summary-pill is-${tone}`}>
      <span className="summary-pill-icon">{icon}</span>
      <span className="summary-pill-text">
        {label}: <strong>{value}</strong>
      </span>
    </div>
  )
}

/* --------------------- Routing --------------------- */

const kindByPath: Record<string, FindingKind> = {
  '/detect/findings': 'sca',
  '/detect/findings/sca': 'sca',
  '/detect/findings/iac': 'iac',
  '/detect/findings/secrets': 'secrets',
  '/detect/findings/containers': 'containers',
  '/detect/findings/ai-ml': 'ai-ml',
}

const pathByKind: Record<FindingKind, string> = {
  sca: '/detect/findings/sca',
  iac: '/detect/findings/iac',
  secrets: '/detect/findings/secrets',
  containers: '/detect/findings/containers',
  'ai-ml': '/detect/findings/ai-ml',
}

/* --------------------- Main page --------------------- */

export function ApplicationFindings() {
  const { show } = useToast()
  const { path, navigate } = useRouter()
  const activeKind: FindingKind = kindByPath[path] ?? 'sca'

  const [query, setQuery] = useState('')
  const [repo, setRepo] = useState<string[]>([])
  const [env, setEnv] = useState<string[]>([])
  const [severity, setSeverity] = useState<string[]>(['Critical', 'High'])
  const [confidence, setConfidence] = useState<string[]>([])
  const [status, setStatus] = useState<string[]>([])
  const [fixAvailable, setFixAvailable] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const rows = tabMeta[activeKind].rows
  const summary = kindSummary[activeKind]

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (query) {
        const q = query.toLowerCase()
        if (!JSON.stringify(row).toLowerCase().includes(q)) return false
      }
      if (repo.length && !repo.includes(row.repo)) return false
      if (env.length && !env.includes(row.env)) return false
      if (severity.length && !severity.includes(row.severity)) return false
      if (confidence.length) {
        const band = row.confidence >= 75 ? 'High' : row.confidence >= 50 ? 'Medium' : 'Low'
        if (!confidence.includes(band)) return false
      }
      if (status.length && !status.includes(row.status)) return false
      if (fixAvailable.length) {
        const needFix = fixAvailable.includes('Yes')
        const needNoFix = fixAvailable.includes('No')
        if (needFix && !needNoFix && !row.fixAvailable) return false
        if (needNoFix && !needFix && row.fixAvailable) return false
      }
      return true
    })
  }, [rows, query, repo, env, severity, confidence, status, fixAvailable])

  const pageSize = 10
  const pageCount = Math.max(1, Math.ceil(tabMeta[activeKind].total / pageSize))
  const startIdx = (page - 1) * pageSize + 1
  const endIdx = Math.min(startIdx + pageSize - 1, tabMeta[activeKind].total)

  const activeColumns = columnsByKind[activeKind]
  const allRepos = useMemo(() => Array.from(new Set(rows.map((r) => r.repo))).sort(), [rows])

  const clearAll = () => {
    setQuery('')
    setRepo([])
    setEnv([])
    setSeverity([])
    setConfidence([])
    setStatus([])
    setFixAvailable([])
  }

  const activeFilterCount =
    (query ? 1 : 0) + repo.length + env.length + severity.length + confidence.length + status.length + fixAvailable.length

  const toggleRowSelection = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (selected.size === filtered.length && filtered.length > 0) setSelected(new Set())
    else setSelected(new Set(filtered.map((r) => r.id)))
  }

  return (
    <main className="findings-page">
      <header className="findings-head">
        <h1>Application &amp; Supply Chain Findings</h1>
        <button
          type="button"
          className="findings-export"
          onClick={() => show('Findings exported as CSV.')}
        >
          <ExportIcon />
          <span>Export Data</span>
        </button>
      </header>

      {/* Summary pills */}
      <section className="findings-chips">
        <SummaryChip label="Total" value={summary.total} tone="neutral" icon={<DocumentIcon />} />
        <SummaryChip label="Critical/High" value={summary.criticalHigh} tone="amber" icon={<WarningIcon />} />
        <SummaryChip label="Likely Exploitable" value={summary.likelyExploitable} tone="red" icon={<DangerIcon />} />
        <SummaryChip label="New" value={summary.newItems} tone="blue" icon={<SparklesIcon />} />
        <SummaryChip label="Validation Candidates" value={summary.validationCandidates} tone="green" icon={<CheckIcon />} />
      </section>

      {/* Underline tabs + insights link */}
      <section className="findings-tabs-row">
        <div className="findings-tabs" role="tablist">
          {(Object.keys(tabMeta) as FindingKind[]).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={activeKind === k}
              className={`findings-tab ${activeKind === k ? 'is-active' : ''}`}
              onClick={() => {
                setPage(1)
                setSelected(new Set())
                navigate(pathByKind[k])
              }}
            >
              {tabMeta[k].label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="view-insights-btn"
          onClick={() => show(`Opened ${tabMeta[activeKind].label} Insights.`)}
        >
          View Insights
        </button>
      </section>

      {/* Filter bar */}
      <section className="findings-filterbar">
        <div className="findings-search">
          <SearchIcon />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder={
              activeKind === 'secrets'
                ? 'Search secret, repo, or file...'
                : activeKind === 'ai-ml'
                  ? 'Search model, asset, or category...'
                  : activeKind === 'iac'
                    ? 'Search resource, rule, or framework...'
                    : 'Search CVE, package, image...'
            }
          />
        </div>
        <div className="findings-filters">
          <FilterChip
            label="Repo"
            value={repo}
            onChange={setRepo}
            options={allRepos.map((r) => ({ value: r, label: r }))}
          />
          <FilterChip
            label="Env"
            value={env}
            onChange={setEnv}
            options={[
              { value: 'prod', label: 'prod' },
              { value: 'staging', label: 'staging' },
              { value: 'dev', label: 'dev' },
              { value: 'test', label: 'test' },
            ]}
          />
          <FilterChip
            label="Severity"
            value={severity}
            onChange={setSeverity}
            options={[
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ]}
          />
          <FilterChip
            label="Confidence"
            value={confidence}
            onChange={setConfidence}
            options={[
              { value: 'High', label: 'High (≥75%)' },
              { value: 'Medium', label: 'Medium (50–74%)' },
              { value: 'Low', label: 'Low (<50%)' },
            ]}
          />
          <FilterChip
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'Open', label: 'Open' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Ignored', label: 'Ignored' },
              { value: 'Resolved', label: 'Resolved' },
            ]}
          />
          <FilterChip
            label="Fix Available"
            value={fixAvailable}
            onChange={setFixAvailable}
            options={[
              { value: 'Yes', label: 'Yes' },
              { value: 'No', label: 'No' },
            ]}
          />
          <span className="filter-divider" aria-hidden="true" />
          <button
            type="button"
            className="clear-all-link"
            disabled={activeFilterCount === 0}
            onClick={clearAll}
          >
            Clear All
          </button>
        </div>
      </section>

      {/* Table card */}
      <section className="findings-card">
        <div className="findings-table-scroll">
          <table className="findings-table">
            <thead>
              <tr>
                <th className="col-check">
                  <Checkbox
                    checked={selected.size > 0 && selected.size === filtered.length}
                    indeterminate={selected.size > 0 && selected.size < filtered.length}
                    onChange={toggleAll}
                    ariaLabel="Select all"
                  />
                </th>
                {activeColumns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                <th className="col-action" aria-label="row actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={activeColumns.length + 2} className="findings-empty">
                    No findings match these filters. Try clearing a few.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id}>
                    <td className="col-check">
                      <Checkbox
                        checked={selected.has(row.id)}
                        onChange={() => toggleRowSelection(row.id)}
                        ariaLabel={`Select ${row.id}`}
                      />
                    </td>
                    {activeColumns.map((col) => (
                      <td key={col.key}>{col.render(row, { show })}</td>
                    ))}
                    <td className="col-action">
                      <button
                        type="button"
                        className="row-action-btn"
                        aria-label={`Actions for ${row.id}`}
                        onClick={() => show(`Actions for ${row.id}`)}
                      >
                        <MoreIcon />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="findings-footer">
          <span className="findings-footer-count">
            Showing {startIdx}-{endIdx} of {tabMeta[activeKind].total.toLocaleString()} findings
          </span>
          <div className="findings-pagination">
            <button
              type="button"
              className="pagination-btn pagination-nav"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeftIcon />
            </button>
            {buildPageList(page, pageCount).map((token, idx) =>
              token === '…' ? (
                <span key={`gap-${idx}`} className="pagination-gap">
                  …
                </span>
              ) : (
                <button
                  key={token}
                  type="button"
                  className={`pagination-btn ${page === token ? 'is-active' : ''}`}
                  onClick={() => setPage(token as number)}
                >
                  {token}
                </button>
              ),
            )}
            <button
              type="button"
              className="pagination-btn pagination-nav"
              disabled={page === pageCount}
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              aria-label="Next page"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </footer>
      </section>
    </main>
  )
}

/* --------------------- Checkbox primitive --------------------- */

function Checkbox({
  checked,
  indeterminate,
  onChange,
  ariaLabel,
}: {
  checked: boolean
  indeterminate?: boolean
  onChange: () => void
  ariaLabel: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={`tbl-check ${checked ? 'is-checked' : ''} ${indeterminate ? 'is-indeterminate' : ''}`}
    >
      {indeterminate ? <span className="tbl-check-dash" /> : checked ? <CheckIcon /> : null}
    </button>
  )
}

/* --------------------- Pagination helper --------------------- */

function buildPageList(current: number, total: number): Array<number | '…'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: Array<number | '…'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push('…')
  for (let i = start; i <= end; i += 1) pages.push(i)
  if (end < total - 1) pages.push('…')
  pages.push(total)
  return pages
}

// Unused re-export guards for codemod tools
void InfoIcon
