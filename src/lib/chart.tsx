import { useCallback, useRef, useState, type ReactNode } from 'react'

export type TooltipState = {
  x: number
  y: number
  content: ReactNode
} | null

export function useChartTooltip() {
  const [tooltip, setTooltip] = useState<TooltipState>(null)
  const ref = useRef<HTMLDivElement | null>(null)

  const showAt = useCallback((clientX: number, clientY: number, content: ReactNode) => {
    const host = ref.current
    if (!host) return
    const rect = host.getBoundingClientRect()
    setTooltip({ x: clientX - rect.left, y: clientY - rect.top, content })
  }, [])

  const hide = useCallback(() => setTooltip(null), [])

  return { tooltip, showAt, hide, ref }
}

export function ChartTooltip({ tooltip }: { tooltip: TooltipState }) {
  if (!tooltip) return null
  const x = tooltip.x
  const y = tooltip.y
  return (
    <div
      className="chart-tooltip"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
      role="tooltip"
    >
      {tooltip.content}
    </div>
  )
}
