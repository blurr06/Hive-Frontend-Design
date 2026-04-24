import { useEffect, useMemo, useState } from 'react'
import hayrokMark from '../assets/hayrok-mark.png'
import hiveBee from '../assets/hive-bee.png'
import {
  AppsIcon,
  AuditIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  LockIcon,
  LogoutIcon,
  ShieldIcon,
  UsersIcon,
} from '../lib/icons'
import { HayAiLogo, isHayAiLabel } from '../lib/hayAiBrand'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { homeItem, navGroups, portals, type PortalKey } from '../data/nav'

function PortalGlyph({ variant }: { variant: 'users' | 'shield' | 'audit' }) {
  if (variant === 'users') return <UsersIcon className="sidebar-glyph" />
  if (variant === 'shield') return <ShieldIcon className="sidebar-glyph" />
  return <AuditIcon className="sidebar-glyph" />
}

type Props = {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: Props) {
  const { path, navigate } = useRouter()
  const { show } = useToast()
  const isHome = path === '/' || path === ''
  const [selectedPortal, setSelectedPortal] = useState<PortalKey>('user')

  const visibleGroups = useMemo(() => {
    if (!isHome) return navGroups

    return [
      { ...navGroups.find((group) => group.id === 'exposure')!, items: navGroups.find((group) => group.id === 'exposure')!.items },
      { ...navGroups.find((group) => group.id === 'validations')!, items: navGroups.find((group) => group.id === 'validations')!.items },
      {
        ...navGroups.find((group) => group.id === 'detect')!,
        items: navGroups.find((group) => group.id === 'detect')!.items.filter((item) => item.id === 'all-signals' || item.id === 'asset-inventory'),
      },
      { ...navGroups.find((group) => group.id === 'monitor')!, items: navGroups.find((group) => group.id === 'monitor')!.items },
      ...navGroups.filter((group) => !['exposure', 'validations', 'detect', 'monitor'].includes(group.id)),
    ]
  }, [isHome])

  const buildExpanded = (currentPath: string, groups = visibleGroups) => {
    if (currentPath === '/' || currentPath === '') {
      return Object.fromEntries(groups.map((group) => [group.id, group.id === 'validations' || group.id === 'detect']))
    }

    return Object.fromEntries(
      groups.map((group) => [group.id, group.items.some((item) => item.path === currentPath) || group.id === 'validations' || group.id === 'detect']),
    )
  }

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => buildExpanded(path, visibleGroups))

  useEffect(() => {
    setExpanded(buildExpanded(path, visibleGroups))
  }, [path, visibleGroups])

  const handlePortal = (key: PortalKey, label: string, locked: boolean) => {
    if (locked) {
      show(`${label} is locked in the current workspace.`)
      return
    }
    setSelectedPortal(key)
    show(`${label} selected.`)
  }

  const go = (nextPath: string, label: string) => {
    navigate(nextPath)
    onClose()
    show(`${label} opened.`)
  }

  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Primary">
      <div className="sidebar-brand">
        <div className="brand-lockup">
          <div className="brand-mark-wrap">
            <img alt="Hayrok mark" className="brand-mark" src={hayrokMark} />
          </div>
          <div className="brand-copy">
            <span className="brand-name">Hayrok</span>
            <span className="brand-product">
              <img alt="" src={hiveBee} />
              HIVE
            </span>
          </div>
        </div>
        <button aria-label="Workspace apps" className="brand-apps-button" onClick={() => show('Workspace apps coming next.')} type="button">
          <AppsIcon />
        </button>
      </div>

      <div className="sidebar-scroll">
        <div className="sidebar-label sidebar-label-main">MAIN</div>

        <section className="sidebar-block">
          <div className="sidebar-label">Portal Switcher</div>
          <div className="sidebar-stack">
            {portals.map((item) => (
              <button
                key={item.key}
                className={`portal-button ${selectedPortal === item.key ? 'is-active' : ''}`}
                onClick={() => handlePortal(item.key, item.label, item.locked)}
                type="button"
              >
                <span className="portal-button-main">
                  <PortalGlyph variant={item.icon} />
                  <span>{item.label}</span>
                </span>
                {item.locked ? <LockIcon className="portal-lock-icon" /> : <span className="portal-live-dot" />}
              </button>
            ))}
          </div>
        </section>

        <section className="sidebar-block">
          <div className="sidebar-label">Current Organization</div>
          <button className="org-selector" onClick={() => show('Organization switcher coming soon.')} type="button">
            <span className="org-selector-main">
              <span className="org-chip">OA</span>
              <span className="org-name">ORG A</span>
            </span>
            <ChevronDownIcon />
          </button>
        </section>

        <section className="sidebar-block">
          <div className="sidebar-label">Main</div>
          <button
            className={`sidebar-link ${path === homeItem.path ? 'is-current' : ''}`}
            onClick={() => go(homeItem.path, homeItem.label)}
            type="button"
          >
            {homeItem.label}
          </button>
        </section>

        {visibleGroups.map((group) => {
          const isOpen = expanded[group.id]
          return (
            <section key={group.id} className="sidebar-block">
              <button
                className="sidebar-group-trigger"
                onClick={() => setExpanded((prev) => ({ ...prev, [group.id]: !prev[group.id] }))}
                type="button"
                aria-expanded={isOpen}
              >
                <span className="sidebar-label">{group.title}</span>
                <ChevronDownIcon className={isOpen ? 'is-open' : ''} />
              </button>
              {isOpen ? (
                <div className="sidebar-stack">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      className={`sidebar-sub-link ${path === item.path ? 'is-active' : ''}`}
                      onClick={() => go(item.path, item.label)}
                      type="button"
                    >
                      {isHayAiLabel(item.label) ? (
                        <span className="sidebar-brand-link">
                          <HayAiLogo variant="dark" size={16} alt="" />
                          <span>{item.label}</span>
                        </span>
                      ) : (
                        item.label
                      )}
                    </button>
                  ))}
                </div>
              ) : null}
            </section>
          )
        })}

        <section className="sidebar-block sidebar-block-logout">
          <div className="sidebar-label">Logout</div>
          <button
            className="sidebar-sub-link is-logout"
            onClick={() => show('Signed out of the prototype shell.')}
            type="button"
          >
            <LogoutIcon />
            <span>Log out</span>
          </button>
        </section>

        <button
          className="explore-button"
          onClick={() => {
            navigate('/')
            show('Explore launched from the navigation shell.')
          }}
          type="button"
        >
          <span>Explore</span>
          <ChevronRightIcon />
        </button>
      </div>
    </aside>
  )
}
