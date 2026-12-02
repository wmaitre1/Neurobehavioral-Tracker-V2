import { Link } from 'react-router'
import { ConfounderChips } from '@/components/confounder-chips'
import type { SessionRow } from './trend-data'

/** The confounder lane: each session's eye state and confounders, keyed S1, S2… like the charts. */
export function SessionTimeline({ rows }: { rows: SessionRow[] }) {
  return (
    <section className="rounded-xl border bg-card p-4" aria-labelledby="timeline-title">
      <h3 id="timeline-title" className="text-sm font-semibold">
        Session timeline &amp; confounders
      </h3>
      <p className="mb-2 text-xs text-muted-foreground">Read every trend alongside the conditions it was recorded under.</p>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2">
        {rows.map((r) => (
          <li key={r.key} className="flex flex-col gap-1 rounded-lg border p-2">
            <Link to={`/sessions/${r.sessionId}/summary`} className="text-xs font-semibold text-primary hover:underline">
              {r.key} · {r.dateLabel}
            </Link>
            <span className="text-[0.7rem] text-muted-foreground tabular-nums">
              {r.overallRate.denominator} stimulus · {r.commandTotal} command trials
            </span>
            <ConfounderChips eyeState={r.eyeState} confounders={r.confounders} size="sm" />
          </li>
        ))}
      </ol>
    </section>
  )
}
