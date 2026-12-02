import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { ChartCard } from './chart-card'
import { LowNLegend, rateDot, SessionTooltip } from './chart-parts'
import { formatRate } from './format-rate'
import type { SessionRow } from './trend-data'

const COLOR = 'var(--primary)'

/** Command-following % per session. Equivocal trials are excluded and listed separately. */
export function CommandChart({ rows }: { rows: SessionRow[] }) {
  const withCommands = rows.filter((r) => r.commandTotal > 0)
  const config: ChartConfig = { commandPct: { label: 'Command-following', color: COLOR } }
  const series = [{ key: 'cmd', label: 'Correct', color: COLOR, rate: (r: SessionRow) => r.commandRate }]

  return (
    <ChartCard
      title="Command following"
      description="Correct ÷ (correct + incorrect + no response). Equivocal trials are listed in the table, not counted."
      chart={
        withCommands.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No command trials yet.</p>
        ) : (
          <>
            <ChartContainer config={config} className="aspect-auto h-56 w-full">
              <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 0, left: 4 }} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="key" tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="%" tickLine={false} axisLine={false} width={48} />
                <Tooltip content={<SessionTooltip series={series} />} />
                <Line
                  dataKey="commandPct"
                  name="Command-following"
                  stroke={COLOR}
                  strokeWidth={2}
                  connectNulls
                  isAnimationActive={false}
                  dot={rateDot((p) => (p as unknown as SessionRow).commandRate)}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ChartContainer>
            <LowNLegend />
          </>
        )
      }
      table={
        <table className="w-full text-xs">
          <caption className="sr-only">Command following per session</caption>
          <thead className="text-left text-muted-foreground">
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">Session</th>
              <th scope="col" className="py-1 pr-3 font-medium">Correct</th>
              <th scope="col" className="py-1 pr-3 font-medium">Equivocal</th>
              <th scope="col" className="py-1 pr-3 font-medium">All command trials</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t">
                <th scope="row" className="py-1 pr-3 text-left font-normal">
                  {r.key} · {r.dateLabel}
                </th>
                <td className="py-1 pr-3 tabular-nums">{formatRate(r.commandRate)}</td>
                <td className="py-1 pr-3 tabular-nums">{r.equivocal}</td>
                <td className="py-1 pr-3 tabular-nums">{r.commandTotal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  )
}
