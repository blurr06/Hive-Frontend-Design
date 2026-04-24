import { useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { HayAiInlineText, HayAiLogo } from '../lib/hayAiBrand'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, SearchControl, StatusPill, Tabs } from './primitives'
import { CheckIcon, ChevronRightIcon, ExportIcon, FilterIcon, PlusIcon, SparklesIcon, WarningIcon, WorkflowIcon } from '../lib/icons'

/* ------------------------------ Risk Decisions ------------------------------ */

type Decision = {
  id: string
  finding: string
  option: 'accept' | 'mitigate' | 'escalate' | 'defer'
  rationale: string
  owner: string
  sla: string
  state: 'pending' | 'approved' | 'expired'
}

const decisions: Decision[] = [
  { id: 'DEC-2214', finding: 'JWT replay on auth-service', option: 'mitigate', rationale: 'MFA uplift + token rotation', owner: 'Priya R.', sla: '2h', state: 'pending' },
  { id: 'DEC-2213', finding: 'Exposed S3 analytics-exports', option: 'mitigate', rationale: 'Private + VPC endpoint', owner: 'Zeke A.', sla: '18h', state: 'approved' },
  { id: 'DEC-2212', finding: 'Outdated libwebp', option: 'defer', rationale: 'Patch bundled with Q2 base image', owner: 'Linh D.', sla: '32h', state: 'approved' },
  { id: 'DEC-2211', finding: 'Secrets drift (terraform)', option: 'mitigate', rationale: 'Secrets Manager migration', owner: 'Kofi M.', sla: '5h', state: 'pending' },
  { id: 'DEC-2210', finding: 'OPA policy regression', option: 'escalate', rationale: 'Blocks prod deploy', owner: 'Tolu O.', sla: 'breached', state: 'pending' },
]

export function RiskDecisions() {
  const { show } = useToast()
  const [tab, setTab] = useState('all')
  const filtered = tab === 'all' ? decisions : decisions.filter((d) => d.state === tab)

  return (
    <PageShell
      title="Risk Decisions"
      description="Where findings meet judgment: accept, mitigate, escalate, defer. Every choice is logged with rationale."
      actions={
        <>
          <ActionButton icon={<FilterIcon />} onClick={() => show('Decision filters opened.')}>
            Filters
          </ActionButton>
          <ActionButton tone="primary" icon={<HayAiLogo variant="light" size={16} alt="" />} onClick={() => show('Hay AI drafted recommendations.')}>
            Draft with Hay AI
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="Open decisions" value="47" delta="-6" deltaTone="green" hint="last 24h" />
        <KPI label="Breached SLAs" value="3" delta="+1" deltaTone="red" hint="escalated" />
        <KPI label="Avg. time to decide" value="42m" delta="-11m" deltaTone="green" hint="p95 < 2h" />
        <KPI label="Auto-mitigated" value="128" delta="+18" deltaTone="green" hint="Hay AI" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Decision ledger</h3>
            <p>Immutable audit log — every entry is evidence-linked</p>
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { key: 'all', label: 'All', count: decisions.length },
              { key: 'pending', label: 'Pending', count: decisions.filter((d) => d.state === 'pending').length },
              { key: 'approved', label: 'Approved', count: decisions.filter((d) => d.state === 'approved').length },
              { key: 'expired', label: 'Expired', count: decisions.filter((d) => d.state === 'expired').length },
            ]}
          />
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Decision</th>
                <th>Finding</th>
                <th>Option</th>
                <th>Rationale</th>
                <th>Owner</th>
                <th>SLA</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.id}</strong>
                  </td>
                  <td>{d.finding}</td>
                  <td>
                    <StatusPill tone={d.option === 'accept' ? 'blue' : d.option === 'mitigate' ? 'green' : d.option === 'escalate' ? 'red' : 'amber'}>
                      {d.option}
                    </StatusPill>
                  </td>
                  <td>{d.rationale}</td>
                  <td>{d.owner}</td>
                  <td className={d.sla === 'breached' ? 'sla-breached' : ''}>{d.sla}</td>
                  <td>
                    <StatusPill tone={d.state === 'approved' ? 'green' : d.state === 'expired' ? 'red' : 'amber'}>{d.state}</StatusPill>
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

/* ------------------------------ Approvals ------------------------------ */

type Approval = {
  id: string
  type: 'Risk acceptance' | 'Exception' | 'Unblock' | 'Change window'
  requestor: string
  approver: string
  summary: string
  submitted: string
  state: 'pending' | 'approved' | 'denied'
}

const approvals: Approval[] = [
  { id: 'APR-884', type: 'Risk acceptance', requestor: 'Priya R.', approver: 'CISO', summary: 'Accept 30d exposure on /auth token replay until MFA uplift ships', submitted: '4m ago', state: 'pending' },
  { id: 'APR-883', type: 'Unblock', requestor: 'Platform Sec', approver: 'Payments Risk', summary: 'Release change-freeze for payments fuzzing run', submitted: '18m ago', state: 'pending' },
  { id: 'APR-882', type: 'Exception', requestor: 'AppSec', approver: 'Security Architect', summary: '90d exception on log4j patch cadence (vendor library)', submitted: '1h ago', state: 'approved' },
  { id: 'APR-881', type: 'Change window', requestor: 'Edge', approver: 'Release Mgr', summary: 'Off-hours window Thu 02:00 UTC for rate-limit tuning', submitted: '2h ago', state: 'approved' },
  { id: 'APR-880', type: 'Risk acceptance', requestor: 'Data Platform', approver: 'CISO', summary: 'Public S3 for marketing site assets', submitted: '3h ago', state: 'denied' },
]

export function Approvals() {
  const { show } = useToast()
  const [tab, setTab] = useState('all')
  const filtered = tab === 'all' ? approvals : approvals.filter((a) => a.state === tab)

  return (
    <PageShell
      title="Approvals & Requests"
      description="Every request that needs a signature, routed to the right approver with context attached."
      actions={
        <ActionButton tone="primary" icon={<PlusIcon />} onClick={() => show('New approval request opened.')}>
          New request
        </ActionButton>
      }
    >
      <section className="kpi-grid">
        <KPI label="Pending requests" value="14" delta="+2" deltaTone="amber" hint="median age 36m" />
        <KPI label="Approved today" value="8" delta="+3" deltaTone="green" hint="5 with conditions" />
        <KPI label="Denied today" value="2" hint="with rationale" />
        <KPI label="Approver SLA" value="92%" delta="+1%" deltaTone="green" hint="within 4h" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Approval queue</h3>
            <p>Approvers see their open queue here; everyone else sees status only</p>
          </div>
          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              { key: 'all', label: 'All', count: approvals.length },
              { key: 'pending', label: 'Pending', count: approvals.filter((a) => a.state === 'pending').length },
              { key: 'approved', label: 'Approved', count: approvals.filter((a) => a.state === 'approved').length },
              { key: 'denied', label: 'Denied', count: approvals.filter((a) => a.state === 'denied').length },
            ]}
          />
        </header>
        <ul className="approval-list">
          {filtered.map((a) => (
            <li key={a.id}>
              <div className="approval-head">
                <strong>{a.id}</strong>
                <StatusPill tone="blue">{a.type}</StatusPill>
                <StatusPill tone={a.state === 'approved' ? 'green' : a.state === 'denied' ? 'red' : 'amber'}>{a.state}</StatusPill>
              </div>
              <p>{a.summary}</p>
              <div className="approval-meta">
                <span>Requestor · {a.requestor}</span>
                <span>Approver · {a.approver}</span>
                <span>Submitted · {a.submitted}</span>
              </div>
              {a.state === 'pending' ? (
                <div className="approval-actions">
                  <button type="button" className="ghost-button" onClick={() => show(`${a.id} denied with note.`)}>
                    Deny
                  </button>
                  <button type="button" className="primary-button" onClick={() => show(`${a.id} approved.`)}>
                    <CheckIcon />
                    <span>Approve</span>
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </article>
    </PageShell>
  )
}

/* ------------------------------ Remediation ------------------------------ */

type Remediation = {
  id: string
  title: string
  owner: string
  team: string
  progress: number
  eta: string
  priority: 'P0' | 'P1' | 'P2'
  state: 'in-flight' | 'blocked' | 'done'
}

const remediations: Remediation[] = [
  { id: 'RM-3312', title: 'Rotate all long-lived JWT signing keys', owner: 'Priya R.', team: 'Identity', progress: 72, eta: 'Tomorrow 18:00 UTC', priority: 'P0', state: 'in-flight' },
  { id: 'RM-3311', title: 'Convert analytics-exports to VPC endpoint', owner: 'Zeke A.', team: 'Data Platform', progress: 44, eta: 'Fri 12:00 UTC', priority: 'P0', state: 'in-flight' },
  { id: 'RM-3310', title: 'Upgrade libwebp across base images', owner: 'Linh D.', team: 'Platform', progress: 90, eta: 'Today 22:00 UTC', priority: 'P1', state: 'in-flight' },
  { id: 'RM-3309', title: 'Replace static webhook secrets with HMAC', owner: 'Kofi M.', team: 'Payments Risk', progress: 18, eta: 'Next week', priority: 'P1', state: 'blocked' },
  { id: 'RM-3308', title: 'Harden SAML binding on identity-broker', owner: 'Priya R.', team: 'Identity', progress: 100, eta: 'Shipped', priority: 'P1', state: 'done' },
]

export function Remediation() {
  const { show } = useToast()
  const [query, setQuery] = useState('')

  const filtered = remediations.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <PageShell
      title="Remediation Management"
      description="Track every fix from the moment it's opened to the moment it ships. Owner-attributed, ETA-honest."
      actions={
        <>
          <ActionButton icon={<ExportIcon />} onClick={() => show('Remediation report exported.')}>
            Export
          </ActionButton>
          <ActionButton tone="primary" icon={<WorkflowIcon />} onClick={() => show('Kanban view opened.')}>
            Kanban view
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        <KPI label="In-flight" value="38" delta="-4" deltaTone="green" hint="tracked to ETA" />
        <KPI label="P0 remediations" value="6" delta="-1" deltaTone="green" hint="48h SLA" />
        <KPI label="Blocked" value="5" delta="+1" deltaTone="amber" hint="owner review" />
        <KPI label="Mean time to resolve" value="2.4d" delta="-0.3d" deltaTone="green" hint="P0/P1 rolling" />
      </section>

      <article className="home-card">
        <header className="home-card-head">
          <div>
            <h3>Remediation tracker</h3>
            <p>One place for execs, owners, and auditors to see the truth</p>
          </div>
          <SearchControl value={query} onChange={setQuery} placeholder="Search remediation" />
        </header>
        <ul className="remediation-list">
          {filtered.map((r) => (
            <li key={r.id} className={`remediation-row is-${r.state}`}>
              <div className="remediation-head">
                <span className={`priority-chip is-${r.priority.toLowerCase()}`}>{r.priority}</span>
                <div>
                  <strong>{r.title}</strong>
                  <span>{r.id} · {r.team} · {r.owner}</span>
                </div>
                <StatusPill tone={r.state === 'done' ? 'green' : r.state === 'blocked' ? 'red' : 'blue'}>{r.state}</StatusPill>
              </div>
              <div className="remediation-progress">
                <div className="remediation-bar">
                  <div className="remediation-fill" style={{ width: `${r.progress}%` }} />
                </div>
                <em>{r.progress}%</em>
                <span>{r.eta}</span>
              </div>
            </li>
          ))}
        </ul>
      </article>
    </PageShell>
  )
}

/* ------------------------------ Hay AI ------------------------------ */

type Thread = { role: 'assist' | 'user'; body: string; when: string }

const seedThread: Thread[] = [
  { role: 'user', body: 'Show me the top 3 exposures I should fix first this week and why.', when: '1m ago' },
  {
    role: 'assist',
    body:
      'Based on today’s validations, the ranked list is:\n1) JWT replay on auth-service — critical, internet-exposed, 4 validation failures in 48h.\n2) Public ACL on analytics-exports — auto-reverts keep reapplying; suggests a Terraform drift source.\n3) Webhook forgery on payments-gateway — partner-exposed with HMAC rotation paused.\nEach one has an owner and an ETA in Remediation Management.',
    when: 'just now',
  },
]

const suggestions = [
  'Draft a risk acceptance letter for DEC-2213',
  'Summarize the payments freeze window policy',
  'Build a MITRE-mapped scenario for JWT replay',
  'What would auto-mitigating libwebp upgrade cost in engineer time?',
]

export function HayAI() {
  const { show } = useToast()
  const [thread, setThread] = useState<Thread[]>(seedThread)
  const [draft, setDraft] = useState('')

  const send = (body: string) => {
    if (!body.trim()) return
    setThread((t) => [
      ...t,
      { role: 'user', body, when: 'just now' },
      { role: 'assist', body: `Working on it — I’ll attach supporting evidence from validated findings and compliance controls in seconds.`, when: 'just now' },
    ])
    setDraft('')
    show('Hay AI is drafting…')
  }

  return (
    <PageShell
      title="Hay AI"
      description="Your co-pilot for risk decisions — grounded in your posture, your scenarios, and your policies."
      actions={<ActionButton icon={<HayAiLogo variant="light" size={16} alt="" />} onClick={() => show('New thread started.')}>New thread</ActionButton>}
    >
      <section className="assist-layout">
        <article className="home-card assist-thread-card">
          <header className="home-card-head">
            <div>
              <h3>Conversation</h3>
              <p>Every response cites findings and controls</p>
            </div>
          </header>
          <ol className="assist-thread">
            {thread.map((msg, i) => (
              <li key={i} className={`assist-message is-${msg.role}`}>
                <div className="assist-message-meta">
                  <strong>{msg.role === 'assist' ? <HayAiInlineText text="Hay AI" variant="light" size={13} /> : 'You'}</strong>
                  <span>{msg.when}</span>
                </div>
                <p>{msg.body}</p>
              </li>
            ))}
          </ol>
          <form
            className="assist-composer"
            onSubmit={(e) => {
              e.preventDefault()
              send(draft)
            }}
          >
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about any posture, scenario, or decision…" />
            <button type="submit" className="primary-button">
              <span>Send</span>
              <ChevronRightIcon />
            </button>
          </form>
        </article>

        <aside className="home-card assist-suggest-card">
          <header className="home-card-head">
            <div>
              <h3>Suggested prompts</h3>
              <p>Built from today’s posture signal</p>
            </div>
          </header>
          <ul className="assist-suggest-list">
            {suggestions.map((s) => (
              <li key={s}>
                <button type="button" onClick={() => send(s)}>
                  <SparklesIcon />
                  <span>{s}</span>
                </button>
              </li>
            ))}
          </ul>
          <footer className="assist-foot">
            <WarningIcon />
            <span>Assistant output is evidence-linked but always reviewer-approved before it changes state.</span>
          </footer>
        </aside>
      </section>
    </PageShell>
  )
}
