import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { CRSR_SUBSCALES, CRSR_TOTAL_MAX, type CrsrSubscale } from '@/domain/vocab'
import { formatDate } from '@/lib/format'
import { ChartCard } from './chart-card'
import type { CrsrRow } from './trend-data'

const COLOR = 'var(--primary)'

interface MiniProps {
  title: string
  max: number
  rows: CrsrRow[]
  value: (row: CrsrRow) => number | null
  caution?: string
}

function CrsrTooltip({ active, payload, title, max }: { active?: boolean; payload?: unknown[]; title: string; max: number }) {
  const list = payload as { payload: CrsrRow & { v: number | null } }[] | undefined
  if (!active || !list?.length) return null
  const row = list[0].payload
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <div className="font-medium">{formatDate(row.date)}</div>
      <div>
        {title}: <span className="tabular-nums">{row.v ?? 'not done'}</span>
        {row.v !== null && ` / ${max}`}
      </div>
      <div className="text-muted-foreground">By {row.values.administeredBy}</div>
    </div>
  )
}

/** One small chart per CRS-R subscale, each on its own 0–max scale. */
function CrsrMini({ title, max, rows, value, caution }: MiniProps) {
  const data = rows.map((r) => ({ ...r, v: value(r) }))
  const config: ChartConfig = { v: { label: title, color: COLOR } }
  return (
    <ChartCard
      title={`${title} (0–${max})`}
      caution={caution}
      chart={
        <ChartContainer config={config} className="aspect-auto h-36 w-full">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="dateLabel" tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis domain={[0, max]} allowDecimals={false} tickCount={max + 1} tickLine={false} axisLine={false} width={36} />
            <Tooltip content={<CrsrTooltip title={title} max={max} />} />
            <Line dataKey="v" name={title} stroke={COLOR} strokeWidth={2} connectNulls dot={{ r: 4, fill: COLOR }} isAnimationActive={false} />
          </LineChart>
        </ChartContainer>
      }
      table={
        <table className="w-full text-xs">
          <caption className="sr-only">{title} scores by date</caption>
          <tbody>
            {data.map((r) => (
              <tr key={r.id} className="border-t">
                <th scope="row" className="py-1 pr-3 text-left font-normal">{formatDate(r.date)}</th>
                <td className="py-1 tabular-nums">{r.v ?? 'not done'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  )
}

export function CrsrCharts({ rows }: { rows: CrsrRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No CRS-R entries yet. Add them on the CRS-R tab.</p>
  }
  const complete = rows.filter((r) => r.values.total !== null)
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {CRSR_SUBSCALES.map((s: CrsrSubscale) => (
        <CrsrMini key={s.key} title={s.label} max={s.max} rows={rows} value={(r) => r.values[s.key]} caution={s.caution} />
      ))}
      <CrsrMini
        title={`Total (complete entries only, ${complete.length} of ${rows.length})`}
        max={CRSR_TOTAL_MAX}
        rows={complete}
        value={(r) => r.values.total}
      />
    </div>
  )
}
