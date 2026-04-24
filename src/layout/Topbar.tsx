import { useEffect, useMemo, useRef, useState } from 'react'
import accountAvatar from '../assets/account-avatar.png'
import { BellIcon, ChevronDownIcon, SearchIcon } from '../lib/icons'
import { HayAiLockup } from '../lib/hayAiBrand'
import { useRouter } from '../lib/router'
import { useToast } from '../lib/toast'
import { homeItem, navGroups } from '../data/nav'

type SearchItem = {
  id: string
  label: string
  section: string
  path: string
}

const assistPrompts = [
  'Summarize the 3 exploitable attack paths for leadership.',
  'Explain why SOC 2 is marked At Risk.',
  'Generate a remediation brief for the top CVE recurrence.',
  'Draft an executive email on the latest validation run.',
]

const notificationItems = [
  {
    title: 'Exploit path confirmed',
    copy: 'Revenue-critical production path validated 9 minutes ago.',
    path: '/exposure/active-validation',
  },
  {
    title: 'Compliance scan overdue',
    copy: 'SOC 2 evidence validation needs a rerun for this workspace.',
    path: '/exposure/compliance',
  },
  {
    title: 'Security detail updated',
    copy: 'Disposition counts changed after the last remediation sync.',
    path: '/exposure/summary',
  },
]

type Props = {
  onOpenSidebar: () => void
}

export function Topbar({ onOpenSidebar }: Props) {
  const { navigate, path } = useRouter()
  const { show } = useToast()
  const [query, setQuery] = useState('')
  const [assistOpen, setAssistOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const isHome = path === '/' || path === ''

  const searchItems = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [{ id: homeItem.id, label: homeItem.label, section: 'Main', path: homeItem.path }]
    navGroups.forEach((group) => {
      group.items.forEach((item) => {
        items.push({ id: item.id, label: item.label, section: group.title, path: item.path })
      })
    })
    return items
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return searchItems.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 7)
  }, [query, searchItems])

  const closeAll = () => {
    setAssistOpen(false)
    setNotificationsOpen(false)
    setAccountOpen(false)
  }

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!rootRef.current) return
      if (!rootRef.current.contains(event.target as Node)) {
        closeAll()
        setQuery('')
      }
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAll()
        setQuery('')
      }
    }
    window.addEventListener('mousedown', handleClick)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('mousedown', handleClick)
      window.removeEventListener('keydown', handleKey)
    }
  }, [])

  const selectResult = (item: SearchItem) => {
    setQuery('')
    navigate(item.path)
    show(`${item.label} opened.`)
  }

  const runAssist = (prompt: string) => {
    setAssistOpen(false)
    navigate('/decide/hay-ai')
    show(`Hay AI: ${prompt}`)
  }

  const openNotification = (title: string, path: string) => {
    setNotificationsOpen(false)
    navigate(path)
    show(`${title} opened.`)
  }

  return (
    <header className={`topbar ${isHome ? 'is-home' : ''}`} ref={rootRef}>
      <button aria-label="Open sidebar" className="mobile-menu-button" onClick={onOpenSidebar} type="button">
        <span />
        <span />
        <span />
      </button>

      <div className="topbar-search-wrap">
        <label className={`topbar-search ${isHome ? 'is-home' : ''}`}>
          <SearchIcon />
          <input
            aria-label="Search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            value={query}
          />
        </label>
        {results.length > 0 ? (
          <div className="menu-popover search-results">
            {results.map((item) => (
              <button key={item.id} className="search-result" onClick={() => selectResult(item)} type="button">
                <span className="search-result-title">{item.label}</span>
                <span className="search-result-section">{item.section}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="topbar-actions">
        <div className="topbar-action-wrap">
          <button
            className={`assist-button ${assistOpen ? 'is-open' : ''}`}
            onClick={() => {
              setAssistOpen((v) => !v)
              setNotificationsOpen(false)
              setAccountOpen(false)
            }}
            type="button"
          >
            <HayAiLockup label="Hay AI" size={28} variant="light" className="assist-button-lockup" />
          </button>
          {assistOpen ? (
            <div className="menu-popover assist-menu">
              <div className="menu-title menu-title-brand">
                <HayAiLockup label="Hay AI" size={24} variant="light" />
              </div>
              {assistPrompts.map((prompt) => (
                <button key={prompt} className="menu-option menu-option-multiline" onClick={() => runAssist(prompt)} type="button">
                  {prompt}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="topbar-action-wrap">
          <button
            aria-label="Notifications"
            className={`notification-button ${notificationsOpen ? 'is-open' : ''}`}
            onClick={() => {
              setNotificationsOpen((v) => !v)
              setAssistOpen(false)
              setAccountOpen(false)
            }}
            type="button"
          >
            <BellIcon />
          </button>
          {notificationsOpen ? (
            <div className="menu-popover notification-menu">
              <div className="menu-title">Notifications</div>
              {notificationItems.map((item) => (
                <button
                  key={item.title}
                  className="menu-option menu-option-multiline"
                  onClick={() => openNotification(item.title, item.path)}
                  type="button"
                >
                  <span className="menu-option-title">{item.title}</span>
                  <span className="menu-option-copy">{item.copy}</span>
                </button>
              ))}
              <button
                className="menu-option is-footer"
                onClick={() => {
                  setNotificationsOpen(false)
                  navigate('/account/notifications')
                  show('All notifications opened.')
                }}
                type="button"
              >
                View all notifications
              </button>
            </div>
          ) : null}
        </div>

        <div className="topbar-action-wrap">
          <button
            className={`account-button ${accountOpen ? 'is-open' : ''}`}
            onClick={() => {
              setAccountOpen((v) => !v)
              setAssistOpen(false)
              setNotificationsOpen(false)
            }}
            type="button"
          >
            <span className="account-button-main">
              <img alt="Account avatar" src={accountAvatar} />
              <span>Hayrok Inc.</span>
            </span>
            <ChevronDownIcon />
          </button>
          {accountOpen ? (
            <div className="menu-popover account-menu">
              <button
                className="menu-option"
                onClick={() => {
                  setAccountOpen(false)
                  navigate('/account/profile')
                  show('Profile opened.')
                }}
                type="button"
              >
                Profile
              </button>
              <button
                className="menu-option"
                onClick={() => {
                  setAccountOpen(false)
                  show('Workspace settings coming soon.')
                }}
                type="button"
              >
                Workspace Settings
              </button>
              <button
                className="menu-option"
                onClick={() => {
                  setAccountOpen(false)
                  navigate('/account/notifications')
                  show('Notification preferences opened.')
                }}
                type="button"
              >
                Notification Preferences
              </button>
              <button
                className="menu-option is-danger"
                onClick={() => {
                  setAccountOpen(false)
                  show('Signed out of the prototype shell.')
                }}
                type="button"
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
