import type { ReactNode } from 'react'
import { HayAiLogo, HayAiLockup, isHayAiLabel } from '../lib/hayAiBrand'
import { useRouter } from '../lib/router'
import { breadcrumbFor } from '../data/nav'

type Props = {
  title: string
  description?: ReactNode
  eyebrow?: ReactNode | false
  actions?: ReactNode
  children: ReactNode
}

export function PageShell({ title, description, eyebrow, actions, children }: Props) {
  const { path } = useRouter()
  const crumb = breadcrumbFor(path)
  const eyebrowLabel = eyebrow === false ? null : eyebrow ?? crumb.group ?? 'Workspace'
  const brandedTitle = isHayAiLabel(title)

  return (
    <main className="page-shell">
      <header className="page-shell-head">
        <div className="page-shell-copy">
          {eyebrowLabel ? (
            <div className="page-shell-eyebrow">
              <HayAiLogo variant="light" size={15} alt="" />
              <span>Hay AI · {eyebrowLabel}</span>
            </div>
          ) : null}
          <h1 className={brandedTitle ? 'page-shell-brand-title' : undefined}>
            {brandedTitle ? <HayAiLockup label={title} variant="light" size={24} /> : title}
          </h1>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div className="page-shell-actions">{actions}</div> : null}
      </header>
      <div className="page-shell-body">{children}</div>
    </main>
  )
}
