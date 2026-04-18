import type { ReactNode } from 'react'
import { SparklesIcon } from '../lib/icons'
import { useRouter } from '../lib/router'
import { breadcrumbFor } from '../data/nav'

type Props = {
  title: string
  description?: string
  eyebrow?: string
  actions?: ReactNode
  children: ReactNode
}

export function PageShell({ title, description, eyebrow, actions, children }: Props) {
  const { path } = useRouter()
  const crumb = breadcrumbFor(path)
  const eyebrowLabel = eyebrow ?? crumb.group ?? 'Workspace'

  return (
    <main className="page-shell">
      <header className="page-shell-head">
        <div className="page-shell-copy">
          <div className="page-shell-eyebrow">
            <SparklesIcon />
            <span>Hay AI · {eyebrowLabel}</span>
          </div>
          <h1>{title}</h1>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div className="page-shell-actions">{actions}</div> : null}
      </header>
      <div className="page-shell-body">{children}</div>
    </main>
  )
}
