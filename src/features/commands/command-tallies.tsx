import type { CommandTrial } from '@/domain/schemas'
import { commandTallies, formatTally } from '@/domain/metrics'
import { commandLabel } from '@/domain/vocab'

/** Live per-command counts, e.g. "Squeeze my hand: 2/3 correct · 1 equivocal". */
export function CommandTallies({ trials }: { trials: CommandTrial[] }) {
  const tallies = commandTallies(trials)
  if (tallies.length === 0) return null
  return (
    <ul className="flex flex-col gap-1 text-sm" aria-label="Results by command">
      {tallies.map((t) => (
        <li key={`${t.command}-${t.customText}`} className="flex flex-wrap justify-between gap-x-4 border-b py-1 last:border-0">
          <span>{commandLabel(t.command, t.customText)}</span>
          <span className="tabular-nums text-muted-foreground">{formatTally(t)}</span>
        </li>
      ))}
    </ul>
  )
}
