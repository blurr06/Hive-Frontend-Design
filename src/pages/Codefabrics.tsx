import { useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, SearchControl, StatusPill, Tabs } from './primitives'
import { ChevronRightIcon, ExportIcon, FilterIcon, LockIcon, PlusIcon, ShieldIcon } from '../lib/icons'

/* ------------------------------ Organizations ------------------------------ */

type Org = {
  id: string
  name: string
  region: string
  seats: number
  users: number
  envs: number
  tier: 'enterprise' | 'growth' | 'starter'
  ssoDomain: string
  state: 'active' | 'suspended'
}

const orgs: Org[] = [
  { id: 'org-hive-main', name: 'Hayrok — Global', region: 'us-east', seats: 850, users: 612, envs: 18, tier: 'enterprise', ssoDomain: 'hayrok.com', state: 'active' },
  { id: 'org-hive-emea', name: 'Hayrok — EMEA', region: 'eu-west', seats: 220, users: 168, envs: 8, tier: 'enterprise', ssoDomain: 'hayrok.eu', state: 'active' },
  { id: 'org-lumen', name: 'Lumen Financial', region: 'us-central', seats: 340, users: 298, envs: 12, tier: 'enterprise', ssoDomain: 'lumenfinancial.com', state: 'active' },
  { id: 'org-helio', name: 'Helio Health', region: 'us-west', seats: 160, users: 142, envs: 6, tier: 'growth', ssoDomain: 'heliohealth.io', state: 'active' },
  { id: 'org-tessera', name: 'Tessera Logistics', region: 'ap-south', seats: 80, users: 51, envs: 3, tier: 'growth', ssoDomain: 'tessera.co', state: 'suspended' },
  { id: 'org-north', name: 'Northwind Labs', region: 'eu-north', seats: 40, users: 26, envs: 2, tier: 'starter', ssoDomain: 'northwind.dev', state: 'active' },
]

export function Organizations() {
  const { show } = useToast()
  const [query, setQuery] = useState('')
  const [tier, setTier] = useState('all')

  const filtered = orgs.filter((o) => {
    if (tier !== 'all' && o.tier !== tier) return false
    if (!query) return true
    return o.name.toLowerCase().includes(query.toLowerCase())
  })

  return (
    <PageShell
      title="Organizations"
      description="Every org you manage, with seat utilization, SSO domains, and environment counts."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Region filter applied.')}>
            Region
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('New organization wizard opened.')}>
            New org
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Organizations" value="6" hint="3 enterprise · 2 growth · 1 starter" />
        <KPI label="Seats provisioned" value="1,690" delta="+40" deltaTone="blue" hint="across all tiers" />
        <KPI label="Active users" value="1,297" delta="+18" deltaTone="green" hint="last 30 days" />
        <KPI label="Environments" value="49" hint="prod · staging · dev" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Org registry</h3>
            <p>Inherits policies from the governance layer</p>
          </div>
          <div className="inline-controls">
            <Tabs
              value={tier}
              onChange={setTier}
              options={[
                { key: 'all', label: 'All', count: orgs.length },
                { key: 'enterprise', label: 'Enterprise' },
                { key: 'growth', label: 'Growth' },
                { key: 'starter', label: 'Starter' },
              ]}
            />
            <SearchControl value={query} onChange={setQuery} placeholder="Search org" />
          </div>
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Region</th>
                <th>Tier</th>
                <th>Seats / Users</th>
                <th>Envs</th>
                <th>SSO domain</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td>
                    <strong>{o.name}</strong>
                    <span className="muted-soft">{o.id}</span>
                  </td>
                  <td>{o.region}</td>
                  <td>
                    <StatusPill tone={o.tier === 'enterprise' ? 'purple' : o.tier === 'growth' ? 'blue' : 'slate'}>{o.tier}</StatusPill>
                  </td>
                  <td>
                    {o.users} / {o.seats}
                  </td>
                  <td>{o.envs}</td>
                  <td>
                    <code className="rule-chip">{o.ssoDomain}</code>
                  </td>
                  <td>
                    <StatusPill tone={o.state === 'active' ? 'green' : 'red'}>{o.state}</StatusPill>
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

/* ------------------------------ Policies ------------------------------ */

type Policy = {
  id: string
  name: string
  scope: 'Global' | 'Env' | 'Asset'
  category: 'Access' | 'Change' | 'Data' | 'Validation'
  owner: string
  enforcement: 'enforce' | 'monitor' | 'disabled'
  version: string
  updated: string
}

const policies: Policy[] = [
  { id: 'POL-ACC-01', name: 'MFA required on admin logins', scope: 'Global', category: 'Access', owner: 'Identity', enforcement: 'enforce', version: '4.2', updated: '3d ago' },
  { id: 'POL-CHG-04', name: 'Prod deploys require peer approval', scope: 'Env', category: 'Change', owner: 'Release', enforcement: 'enforce', version: '2.1', updated: '1w ago' },
  { id: 'POL-DAT-12', name: 'Tier-1 data never leaves region', scope: 'Asset', category: 'Data', owner: 'Data Platform', enforcement: 'enforce', version: '5.0', updated: '2w ago' },
  { id: 'POL-VAL-07', name: 'Daily fuzzing on payments surfaces', scope: 'Asset', category: 'Validation', owner: 'AppSec', enforcement: 'enforce', version: '1.6', updated: '4d ago' },
  { id: 'POL-CHG-01', name: 'Change freeze during release windows', scope: 'Global', category: 'Change', owner: 'Release', enforcement: 'monitor', version: '3.3', updated: '11h ago' },
  { id: 'POL-ACC-11', name: 'Service accounts rotated every 30d', scope: 'Global', category: 'Access', owner: 'Identity', enforcement: 'enforce', version: '2.0', updated: '5d ago' },
  { id: 'POL-DAT-03', name: 'Analytics exports in VPC endpoints only', scope: 'Asset', category: 'Data', owner: 'Data Platform', enforcement: 'monitor', version: '1.2', updated: '2d ago' },
  { id: 'POL-VAL-02', name: 'Every critical finding must be replayed', scope: 'Global', category: 'Validation', owner: 'Platform Sec', enforcement: 'enforce', version: '6.1', updated: '6d ago' },
]

export function Policies() {
  const { show } = useToast()
  const [cat, setCat] = useState<'all' | Policy['category']>('all')
  const [query, setQuery] = useState('')

  const filtered = policies.filter((p) => {
    if (cat !== 'all' && p.category !== cat) return false
    if (!query) return true
    return p.name.toLowerCase().includes(query.toLowerCase()) || p.id.toLowerCase().includes(query.toLowerCase())
  })

  return (
    <PageShell
      title="Policies"
      description="Every rule that governs access, change, data, and validation. Versioned, audited, and policy-as-code."
      actions={
        <>
          <ActionButton icon={<ExportIcon />} onClick={() => show('Policy bundle exported.')}>
            Export bundle
          </ActionButton>
          <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('Policy editor opened.')}>
            New policy
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Policies enforced" value="128" delta="+6" deltaTone="green" hint="across 4 categories" />
        <KPI label="Monitor-only" value="18" hint="staged for enforce" />
        <KPI label="Violations (24h)" value="26" delta="-9" deltaTone="green" hint="auto-remediated 21" />
        <KPI label="Drift flagged" value="4" hint="pending owner ack" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Policy registry</h3>
            <p>Every policy ships with a linked OPA/Rego file and owners</p>
          </div>
          <div className="inline-controls">
            <Tabs
              value={cat}
              onChange={(v) => setCat(v as any)}
              options={[
                { key: 'all', label: 'All', count: policies.length },
                { key: 'Access', label: 'Access' },
                { key: 'Change', label: 'Change' },
                { key: 'Data', label: 'Data' },
                { key: 'Validation', label: 'Validation' },
              ]}
            />
            <SearchControl value={query} onChange={setQuery} placeholder="Search policy" />
          </div>
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Policy</th>
                <th>Scope</th>
                <th>Category</th>
                <th>Owner</th>
                <th>Enforcement</th>
                <th>Version</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <span className="muted-soft">
                      <LockIcon /> {p.id}
                    </span>
                  </td>
                  <td>{p.scope}</td>
                  <td>
                    <StatusPill tone={p.category === 'Access' ? 'purple' : p.category === 'Change' ? 'blue' : p.category === 'Data' ? 'amber' : 'green'}>
                      {p.category}
                    </StatusPill>
                  </td>
                  <td>{p.owner}</td>
                  <td>
                    <StatusPill tone={p.enforcement === 'enforce' ? 'green' : p.enforcement === 'monitor' ? 'amber' : 'slate'}>
                      {p.enforcement}
                    </StatusPill>
                  </td>
                  <td>v{p.version}</td>
                  <td>{p.updated}</td>
                  <td className="table-action-col">
                    <button type="button" className="link-inline" onClick={() => show(`Opened ${p.id}.`)}>
                      Inspect <ChevronRightIcon />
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

void ShieldIcon
