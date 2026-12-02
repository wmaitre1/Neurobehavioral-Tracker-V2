import { useState, type ReactNode } from 'react'
import { TriangleAlertIcon } from 'lucide-react'
import { Switch } from '@/components/ui/switch'

interface ChartCardProps {
  title: string
  description?: ReactNode
  caution?: string
  chart: ReactNode
  table: ReactNode
}

/** A chart with an always-available "Show as table" alternative. */
export function ChartCard({ title, description, caution, chart, table }: ChartCardProps) {
  const [asTable, setAsTable] = useState(false)
  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-5 shadow-card break-inside-avoid">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        <Switch size="sm" isSelected={asTable} onChange={setAsTable} className="no-print gap-1.5">
          <span className="text-xs whitespace-nowrap">Show as table</span>
        </Switch>
      </div>
      {caution && (
        <p className="flex items-start gap-1 text-xs text-warning">
          <TriangleAlertIcon className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          {caution}
        </p>
      )}
      {asTable ? <div className="overflow-x-auto">{table}</div> : chart}
    </section>
  )
}
