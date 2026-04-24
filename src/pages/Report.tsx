import { PageShell } from '../layout/PageShell'
import { HayAiInlineText, HayAiLogo, isHayAiLabel } from '../lib/hayAiBrand'
import { useToast } from '../lib/toast'
import { ActionButton, KPI, StatusPill } from './primitives'
import { CalendarIcon, CheckIcon, ChevronRightIcon, DocumentIcon, ExportIcon } from '../lib/icons'

const reportMeta = {
  executive: {
    title: 'Executive Report',
    description: 'Board-ready narrative of posture, decisions, and outcomes — assembled with evidence links.',
    highlights: [
      { label: 'Posture score', value: '720 / 850', delta: '+18', tone: 'green' as const },
      { label: 'Critical exposure windows', value: '3 open', delta: '-2', tone: 'green' as const },
      { label: 'Remediation velocity', value: '2.4 days', delta: '-0.3 day', tone: 'green' as const },
      { label: 'Compliance readiness', value: '87%', delta: '+2.4%', tone: 'green' as const },
    ],
  },
  technical: {
    title: 'Technical Report',
    description: 'Depth-first view for engineering leads — scenarios, findings, policy drift, and dependencies.',
    highlights: [
      { label: 'Validations / week', value: '3,118', delta: '+8%', tone: 'green' as const },
      { label: 'Unique validated findings', value: '214', delta: '-12', tone: 'green' as const },
      { label: 'Policy drift events', value: '26 open', delta: '+3', tone: 'amber' as const },
      { label: 'Rollback success rate', value: '98.2%', delta: '+0.4%', tone: 'green' as const },
    ],
  },
  supply: {
    title: 'Supply Chain Reports',
    description: 'Vendor posture, attestation freshness, and SBOM risk across every dependency you inherit.',
    highlights: [
      { label: 'Tier-1 vendors monitored', value: '12', delta: '+0', tone: 'blue' as const },
      { label: 'Vendors on watchlist', value: '14', delta: '+2', tone: 'amber' as const },
      { label: 'Critical CVEs (vendor)', value: '6', delta: '-2', tone: 'green' as const },
      { label: 'Mean attestation age', value: '6.2 days', delta: '-1.1 days', tone: 'green' as const },
    ],
  },
} as const

const reportHistory = [
  { name: 'Q1 2026 Executive Narrative', kind: 'Executive', author: 'Hay AI · reviewed by CISO', shipped: '2026-04-03', state: 'shipped' },
  { name: 'March Technical Depth Report', kind: 'Technical', author: 'Platform Security', shipped: '2026-04-02', state: 'shipped' },
  { name: 'Supply Chain Attestation Pack', kind: 'Supply Chain', author: 'Vendor Risk', shipped: '2026-03-30', state: 'shipped' },
  { name: 'Q4 2025 Board Pack', kind: 'Executive', author: 'Hay AI · CISO', shipped: '2026-01-18', state: 'shipped' },
  { name: 'Incident-Retro · Nov outage', kind: 'Technical', author: 'Identity + SRE', shipped: '2025-12-04', state: 'shipped' },
]

const sections = {
  executive: ['Risk posture headline', 'Top 5 exposure windows', 'Decisions made', 'Remediation outcomes', 'Forward look (30d)'],
  technical: ['Validation coverage matrix', 'Top findings by asset', 'Drift timeline', 'SBOM deltas', 'Appendix: evidence links'],
  supply: ['Tier-1 attestation matrix', 'Watchlist movements', 'CVE roll-up by vendor', 'Concentration risk', 'Contract signals'],
} as const

function ReportPage({ kind }: { kind: keyof typeof reportMeta }) {
  const { show } = useToast()
  const meta = reportMeta[kind]
  return (
    <PageShell
      title={meta.title}
      description={meta.description}
      actions={
        <>
          <ActionButton icon={<CalendarIcon />} onClick={() => show('Period set to quarterly.')}>
            Quarterly
          </ActionButton>
          <ActionButton icon={<HayAiLogo variant="light" size={16} alt="" />} onClick={() => show('Hay AI is drafting the narrative…')}>
            Draft with Hay AI
          </ActionButton>
          <ActionButton tone="primary" icon={<ExportIcon />} onClick={() => show(`${meta.title} exported as PDF.`)}>
            Export PDF
          </ActionButton>
        </>
      }
    >
      <section className="kpi-grid">
        {meta.highlights.map((h) => (
          <KPI key={h.label} label={h.label} value={h.value} delta={h.delta} deltaTone={h.tone} />
        ))}
      </section>

      <section className="split-row">
        <article className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Sections</h3>
              <p>Drafted automatically from today’s evidence</p>
            </div>
          </header>
          <ol className="section-list">
            {sections[kind].map((s, i) => (
              <li key={s}>
                <span className="section-number">0{i + 1}</span>
                <div>
                  <strong>{s}</strong>
                  <p className="muted-soft">Auto-drafted · reviewed by section owner</p>
                </div>
                <button type="button" className="link-inline" onClick={() => show(`Opened section: ${s}`)}>
                  Review <ChevronRightIcon />
                </button>
              </li>
            ))}
          </ol>
          <footer className="home-card-foot">
            <span className="muted-soft">
              <CheckIcon /> Reviewers will be notified after the draft is approved.
            </span>
            <button type="button" className="primary-button" onClick={() => show(`${meta.title} sent for review.`)}>
              <span>Send for review</span>
              <ChevronRightIcon />
            </button>
          </footer>
        </article>

        <aside className="home-card">
          <header className="home-card-head">
            <div>
              <h3>Recent shipments</h3>
              <p>All formats are audit-logged</p>
            </div>
          </header>
          <ul className="report-history">
            {reportHistory
              .filter((r) => r.kind === (kind === 'supply' ? 'Supply Chain' : kind === 'executive' ? 'Executive' : 'Technical'))
              .map((r) => (
                <li key={r.name}>
                  <DocumentIcon />
                  <div>
                    <strong>{r.name}</strong>
                    <span>{isHayAiLabel(r.author) ? <HayAiInlineText text={r.author} variant="light" size={13} /> : r.author}</span>
                  </div>
                  <StatusPill tone="green">{r.state}</StatusPill>
                  <span className="muted-soft">{r.shipped}</span>
                </li>
              ))}
          </ul>
        </aside>
      </section>
    </PageShell>
  )
}

export function ExecutiveReport() {
  return <ReportPage kind="executive" />
}

export function TechnicalReport() {
  return <ReportPage kind="technical" />
}

export function SupplyChainReport() {
  return <ReportPage kind="supply" />
}
