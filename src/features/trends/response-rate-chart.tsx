import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartContainer, type ChartConfig } from '@/components/ui/chart'
import { MODALITY_BY_ID, type ModalityId } from '@/domain/vocab'
import { ChartCard } from './chart-card'
import { LowNLegend, rateDot, SessionTooltip } from './chart-parts'
import { formatRate } from './format-rate'
import { MODALITY_COLOR_VAR, modalitiesPresent, toChartData, type SessionRow } from './trend-data'

/** Ink colour for the all-modalities line, so it is never confused with a categorical series. */
const OVERALL_COLOR = 'var(--foreground)'

/** Response rate (% of trials with any response) by modality, per session. */
export function ResponseRateChart({ rows }: { rows: SessionRow[] }) {
  const modalities = modalitiesPresent(rows)
  const config: ChartConfig = {
    overall: { label: 'All modalities', color: OVERALL_COLOR },
    ...Object.fromEntries(modalities.map((m) => [`m_${m}`, { label: MODALITY_BY_ID[m].label, color: MODALITY_COLOR_VAR[m] }])),
  }
  const series = [
    { key: 'overall', label: 'All modalities', color: OVERALL_COLOR, rate: (r: SessionRow) => r.overallRate },
    ...modalities.map((m: ModalityId) => ({
      key: m,
      label: MODALITY_BY_ID[m].label,
      color: MODALITY_COLOR_VAR[m],
      rate: (r: SessionRow) => r.modalityRate[m],
    })),
  ]

  return (
    <ChartCard
      title="Response rate by modality"
      description="% of stimulus trials with any observed response (not “No response”)."
      chart={
        <>
          <ChartContainer config={config} className="aspect-auto h-72 w-full">
            <LineChart data={toChartData(rows)} margin={{ top: 8, right: 12, bottom: 0, left: 4 }} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="key" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} unit="%" tickLine={false} axisLine={false} width={48} />
              <Tooltip content={<SessionTooltip series={series} />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {modalities.map((m) => (
                <Line
                  key={m}
                  dataKey={`m_${m}`}
                  name={MODALITY_BY_ID[m].label}
                  stroke={MODALITY_COLOR_VAR[m]}
                  strokeWidth={1.5}
                  strokeOpacity={0.85}
                  connectNulls
                  isAnimationActive={false}
                  dot={rateDot((p) => (p as unknown as SessionRow).modalityRate[m])}
                  activeDot={{ r: 6 }}
                />
              ))}
              <Line
                dataKey="overall"
                name="All modalities"
                stroke={OVERALL_COLOR}
                strokeWidth={3}
                connectNulls
                isAnimationActive={false}
                dot={rateDot((p) => (p as unknown as SessionRow).overallRate)}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ChartContainer>
          <LowNLegend />
        </>
      }
      table={
        <table className="w-full text-xs">
          <caption className="sr-only">Response rate by modality per session</caption>
          <thead className="text-left text-muted-foreground">
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">Session</th>
              <th scope="col" className="py-1 pr-3 font-medium">All modalities</th>
              {modalities.map((m) => (
                <th key={m} scope="col" className="py-1 pr-3 font-medium">
                  {MODALITY_BY_ID[m].label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t">
                <th scope="row" className="py-1 pr-3 text-left font-normal">
                  {r.key} · {r.dateLabel}
                </th>
                <td className="py-1 pr-3 tabular-nums">{formatRate(r.overallRate)}</td>
                {modalities.map((m) => (
                  <td key={m} className="py-1 pr-3 tabular-nums">
                    {formatRate(r.modalityRate[m])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  )
}
