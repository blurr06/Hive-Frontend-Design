import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type RouterContextValue = {
  path: string
  navigate: (path: string) => void
}

const RouterContext = createContext<RouterContextValue | null>(null)

function readHash(): string {
  if (typeof window === 'undefined') return '/'
  const hash = window.location.hash.replace(/^#/, '')
  return hash || '/'
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<string>(readHash)

  useEffect(() => {
    const handle = () => setPath(readHash())
    window.addEventListener('hashchange', handle)
    return () => window.removeEventListener('hashchange', handle)
  }, [])

  const value = useMemo<RouterContextValue>(
    () => ({
      path,
      navigate: (next) => {
        if (next === path) return
        window.location.hash = next
        setPath(next)
        window.scrollTo({ top: 0, behavior: 'auto' })
      },
    }),
    [path],
  )

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider')
  return ctx
}
