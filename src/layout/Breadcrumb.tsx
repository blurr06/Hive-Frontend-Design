import { ChevronRightIcon, HomeIcon } from '../lib/icons'
import { useRouter } from '../lib/router'
import { breadcrumbFor } from '../data/nav'

export function Breadcrumb() {
  const { path, navigate } = useRouter()
  const crumb = breadcrumbFor(path)
  const isHome = path === '/' || path === ''

  return (
    <div className="breadcrumb-bar">
      <div className="breadcrumb-trail">
        <button className="breadcrumb-home" onClick={() => navigate('/')} type="button" aria-label="Home">
          <HomeIcon />
        </button>
        {isHome ? (
          <>
            <ChevronRightIcon />
            <span className="breadcrumb-text">Home</span>
          </>
        ) : crumb.trail && crumb.trail.length > 0 ? (
          crumb.trail.map((segment, idx) => {
            const isLast = idx === crumb.trail!.length - 1
            return (
              <span key={`${segment}-${idx}`} className="breadcrumb-segment">
                <ChevronRightIcon />
                <span className={isLast ? 'breadcrumb-text' : 'breadcrumb-accent'}>{segment}</span>
              </span>
            )
          })
        ) : (
          <>
            <ChevronRightIcon />
            <span className="breadcrumb-accent">{crumb.group}</span>
            {crumb.item ? (
              <>
                <ChevronRightIcon />
                <span className="breadcrumb-text">{crumb.item}</span>
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
