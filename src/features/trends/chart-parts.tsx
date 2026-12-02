import type { Rate } from '@/domain/metrics'
import { ConfounderChips } from '@/components/confounder-chips'
import { formatDate } from '@/lib/format'
import { formatRate } from './format-rate'
import type { SessionRow } from './trend-data'

interface DotProps {
  cx?: number
  cy?: number
  value?: number | null
  stroke?: string
  payload?: Record<string, unknown>
}

/**
 * Point marker: filled normally, hollow when based on fewer than 3 trials.
 * `rateOf` finds the Rate behind the plotted value.
 */
export function rateDot(rateOf: (payload: Record<string, unknown>) => Rate | undefined) {
  return function RateDot({ cx, cy, value, stroke, payload }: DotProps) {
    if (cx === undefined || cy === undefined || value === null || value === undefined || !payload) return <g />
    const lowN = rateOf(payload)?.lowN ?? false
    return (
      <circle
        cx={cx}
        cy={cy}
        r={4.5}
        stroke={stroke}
        strokeWidth={2}
        fill={lowN ? 'var(--card)' : stroke}
      />
    )
  }
}

interface TooltipEntry {
  name?: string
  color?: string
  dataKey?: string | number
}

interface SessionTooltipProps {
  active?: boolean
  payload?: { payload: SessionRow & Record<string, unknown> } & TooltipEntry[]
  series: { key: string; label: string; color: string; rate: (row: SessionRow) => Rate | undefined }[]
}

/** Tooltip showing every series with its n, plus the session's confounders. */
export function SessionTooltip({ active, payload, series }: SessionTooltipProps) {
  const list = payload as unknown as { payload: SessionRow }[] | undefined
  if (!active || !list?.length) return null
  const row = list[0].payload
  return (
    <div className="grid max-w-72 gap-1.5 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <div className="font-medium">
        {row.key} · {formatDate(row.date)}
      </div>
      <ul className="grid gap-0.5">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-1.5">
            <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
            <span className="text-muted-foreground">{s.label}</span>
            <span className="ml-auto pl-2 tabular-nums">{formatRate(s.rate(row))}</span>
          </li>
        ))}
      </ul>
      <ConfounderChips eyeState={row.eyeState} confounders={row.confounders} size="sm" />
    </div>
  )
}

export function LowNLegend() {
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <svg width="12" height="12" aria-hidden="true">
        <circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      Hollow point = fewer than 3 trials
    </p>
  )
}
