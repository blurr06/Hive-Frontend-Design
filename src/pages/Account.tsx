import { useState } from 'react'
import { PageShell } from '../layout/PageShell'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { HayAiInlineText, isHayAiLabel } from '../lib/hayAiBrand'
import { ActionButton, StatusPill } from './primitives'
import { BellIcon, CheckIcon, ChevronRightIcon, EmailIcon, LockIcon, SaveIcon, ShieldCheckIcon } from '../lib/icons'

/* ------------------------------ Profile ------------------------------ */

const preferenceRows = [
  { id: 'weekly-digest', label: 'Weekly posture digest', description: 'Monday AM summary of drift, decisions, and posture score.', channel: 'email', default: true },
  { id: 'critical-findings', label: 'Critical findings', description: 'Every validated critical finding — immediately.', channel: 'push + email', default: true },
  { id: 'approval-requests', label: 'Approval requests', description: 'When you are the named approver.', channel: 'push', default: true },
  { id: 'hay-summaries', label: 'Hay AI summaries', description: 'When Hay produces an auto-drafted report.', channel: 'email', default: false },
  { id: 'mentions', label: 'Mentions & comments', description: 'When someone tags you on a decision or finding.', channel: 'in-app', default: true },
]

const sessionRows = [
  { device: 'Macbook Pro · Chrome 124', location: 'New York, US', ip: '74.96.214.11', last: 'now', current: true },
  { device: 'iPhone 15 · Hayrok app', location: 'New York, US', ip: '74.96.214.11', last: '28m ago', current: false },
  { device: 'Windows · Edge 123', location: 'Lagos, NG', ip: '197.210.84.22', last: '2d ago', current: false },
]

export function Profile() {
  const { navigate } = useRouter()
  const { show } = useToast()
  const [prefs, setPrefs] = useState(() => Object.fromEntries(preferenceRows.map((p) => [p.id, p.default])) as Record<string, boolean>)
  const [name, setName] = useState('Ebuka Igwegbe')
  const [role, setRole] = useState('Head of Platform Security')
  const [email] = useState('ebuka@hayrok.com')

  return (
    <PageShell
      title="Profile"
      description="Your identity, notification preferences, and active sessions across every device."
      actions={
        <ActionButton tone="primary" icon={<SaveIcon />} onClick={() => show('Profile saved.')}>
          Save changes
        </ActionButton>
      }
    >
      <section className="account-grid">
        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Identity</h3>
              <p>Shown across decisions, approvals, and reports</p>
            </div>
          </header>
          <div className="profile-identity">
            <div className="profile-avatar">{name.split(' ').map((n) => n[0]).slice(0, 2).join('')}</div>
            <div className="profile-identity-meta">
              <label>
                <span>Full name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                <span>Title</span>
                <input value={role} onChange={(e) => setRole(e.target.value)} />
              </label>
              <label>
                <span>Email</span>
                <input value={email} readOnly className="is-readonly" />
              </label>
            </div>
          </div>
          <footer className="home-card-foot">
            <span className="muted-soft">
              <ShieldCheckIcon /> Managed via SSO · Okta
            </span>
            <button type="button" className="link-inline" onClick={() => show('SSO tenant opened.')}>
              Open SSO <ChevronRightIcon />
            </button>
          </footer>
        </article>

        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Security</h3>
              <p>Hardware keys, MFA, and recent events</p>
            </div>
          </header>
          <ul className="security-list">
            <li>
              <div>
                <strong>Hardware MFA</strong>
                <span>YubiKey 5C NFC · enrolled 2025-08-12</span>
              </div>
              <StatusPill tone="green">active</StatusPill>
            </li>
            <li>
              <div>
                <strong>Backup codes</strong>
                <span>6 of 10 codes remaining</span>
              </div>
              <button type="button" className="link-inline" onClick={() => show('Regenerated backup codes.')}>
                Regenerate <ChevronRightIcon />
              </button>
            </li>
            <li>
              <div>
                <strong>Recent sign-ins</strong>
                <span>3 devices · 0 anomalies detected</span>
              </div>
              <button type="button" className="link-inline" onClick={() => show('Security log opened.')}>
                View log <ChevronRightIcon />
              </button>
            </li>
          </ul>
        </article>

        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Active sessions</h3>
              <p>Sign out of any device remotely</p>
            </div>
          </header>
          <ul className="session-list">
            {sessionRows.map((s) => (
              <li key={s.device}>
                <div>
                  <strong>
                    {s.device}
                    {s.current ? <StatusPill tone="blue">this device</StatusPill> : null}
                  </strong>
                  <span>
                    {s.location} · {s.ip}
                  </span>
                </div>
                <span className="muted-soft">{s.last}</span>
                {!s.current ? (
                  <button type="button" className="ghost-button" onClick={() => show(`${s.device} signed out.`)}>
                    Sign out
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </article>

        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Notification preferences</h3>
              <p>Same surface you get from the bell in the top bar</p>
            </div>
          </header>
          <ul className="preference-list">
            {preferenceRows.map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{isHayAiLabel(p.label) ? <HayAiInlineText text={p.label} variant="light" size={14} /> : p.label}</strong>
                  <span>{p.description}</span>
                </div>
                <div className="preference-meta">
                  <span className="rule-chip">{p.channel}</span>
                  <button
                    type="button"
                    className={`toggle ${prefs[p.id] ? 'is-on' : ''}`}
                    onClick={() => setPrefs((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                    aria-pressed={prefs[p.id]}
                  >
                    <span />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <footer className="home-card-foot">
            <button type="button" className="link-inline" onClick={() => navigate('/account/notifications')}>
              Notification history <ChevronRightIcon />
            </button>
          </footer>
        </article>
      </section>
    </PageShell>
  )
}

/* ------------------------------ Notifications ------------------------------ */

type Notif = {
  id: string
  title: string
  body: string
  channel: 'email' | 'push' | 'in-app'
  received: string
  kind: 'critical' | 'approval' | 'report' | 'mention'
  read: boolean
}

const initialNotifs: Notif[] = [
  { id: 'N-9421', title: 'Critical exploit chain validated on auth-service', body: 'Re-play evidence retained. Priya R. is on it.', channel: 'push', received: '2m ago', kind: 'critical', read: false },
  { id: 'N-9420', title: 'Approval needed · APR-884', body: 'Risk acceptance letter for DEC-2214 is in your queue.', channel: 'email', received: '6m ago', kind: 'approval', read: false },
  { id: 'N-9419', title: 'Weekly posture digest is ready', body: 'Posture improved +18 points. 3 critical exposure windows remain.', channel: 'email', received: '1h ago', kind: 'report', read: true },
  { id: 'N-9418', title: 'Zeke A. mentioned you on FND-14820', body: '“Any objection to VPC-endpoint migration starting tonight?”', channel: 'in-app', received: '2h ago', kind: 'mention', read: true },
  { id: 'N-9417', title: 'Hay AI drafted the Q1 Executive Report', body: '5 sections assembled. Waiting for your review.', channel: 'email', received: '3h ago', kind: 'report', read: true },
]

export function Notifications() {
  const { show } = useToast()
  const [items, setItems] = useState(initialNotifs)

  const markAll = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    show('All caught up.')
  }

  return (
    <PageShell
      title="Notifications"
      description="Everything Hayrok has pinged you about, grouped by channel."
      actions={
        <ActionButton tone="primary" icon={<CheckIcon />} onClick={markAll}>
          Mark all read
        </ActionButton>
      }
    >
      <ul className="notif-list">
        {items.map((n) => (
          <li key={n.id} className={`notif-row is-${n.kind} ${n.read ? 'is-read' : ''}`}>
            <span className="notif-icon">
              {n.channel === 'email' ? <EmailIcon /> : n.channel === 'push' ? <BellIcon /> : <LockIcon />}
            </span>
            <div className="notif-main">
              <div className="notif-head">
                <strong>{isHayAiLabel(n.title) ? <HayAiInlineText text={n.title} variant="light" size={14} /> : n.title}</strong>
                {!n.read ? <span className="notif-unread">new</span> : null}
              </div>
              <p>{n.body}</p>
              <div className="notif-meta">
                <span className="rule-chip">{n.channel}</span>
                <span>{n.received}</span>
              </div>
            </div>
            {!n.read ? (
              <button
                type="button"
                className="link-inline"
                onClick={() => setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}
              >
                Mark read
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
