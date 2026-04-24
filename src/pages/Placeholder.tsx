import { ChevronRightIcon } from '../lib/icons'
import { HayAiInlineText, HayAiLogo } from '../lib/hayAiBrand'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { breadcrumbFor } from '../data/nav'

type Props = {
  title: string
  description?: string
}

export function Placeholder({ title, description }: Props) {
  const { path, navigate } = useRouter()
  const { show } = useToast()
  const crumb = breadcrumbFor(path)

  return (
    <main className="placeholder-page">
      <section className="placeholder-hero">
        <div className="placeholder-eyebrow">
          <HayAiLogo variant="light" size={14} alt="" />
          <span>Hay AI · {crumb.group ?? 'Workspace'}</span>
        </div>
        <h1>{title}</h1>
        <p>
          {description ??
            <HayAiInlineText
              text="Hay AI is already reasoning over this surface — the interactive dashboard is queued for the next build pass. Every routing wire, token, and data model is production-ready."
              variant="light"
              size={15}
            />}
        </p>
        <div className="placeholder-actions">
          <button
            className="primary-button"
            onClick={() => {
              navigate('/')
              show('Back to the Home dashboard.')
            }}
            type="button"
          >
            <span>Back to Home</span>
            <ChevronRightIcon />
          </button>
          <button
            className="ghost-button"
            onClick={() => show(`${title} feedback captured — thanks!`)}
            type="button"
          >
            Request this view
          </button>
        </div>
      </section>

      <section className="placeholder-grid">
        {[
          { step: 'Reasoning layer', copy: 'Hay AI ingests live signals from every scan, validation, and policy change.' },
          { step: 'Grounded evidence', copy: 'Every AI decision links back to the exact finding, control, and owner.' },
          { step: 'Autonomous action', copy: 'Auto-mitigation queues — always reversible, always auditable.' },
          { step: 'Live in next sprint', copy: 'This surface ships with the next Hay AI engine release.' },
        ].map((item, idx) => (
          <article key={item.step} className="placeholder-card">
            <span className="placeholder-step">0{idx + 1}</span>
            <strong>{item.step}</strong>
            <p>{item.copy.includes('Hay AI') ? <HayAiInlineText text={item.copy} variant="light" size={14} /> : item.copy}</p>
          </article>
        ))}
      </section>
    </main>
  )
}
