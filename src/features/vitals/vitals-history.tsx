import { Trash2Icon } from 'lucide-react'
import { IconButton } from '@/components/icon-button'
import { restoreRecord, softDeleteRecord } from '@/db/repo'
import type { PhysObservation, StimulusTrial } from '@/domain/schemas'
import { cToF, PHYS_SIGN_BY_ID, VITALS, labelOf, type VitalKey } from '@/domain/vocab'
import { formatTime } from '@/lib/format'
import { usePrefs } from '@/lib/prefs'
import { toastWithUndo } from '@/lib/undo-toast'
import { describeTrial } from '@/features/stimuli/trial-draft'

interface VitalsHistoryProps {
  observations: PhysObservation[]
  trials: StimulusTrial[]
  editable: boolean
}

function Delta({ value }: { value: number }) {
  if (value === 0) return null
  return (
    <span className="ml-1 text-[0.7rem] text-muted-foreground">
      ({value > 0 ? '+' : ''}
      {Math.round(value * 10) / 10})
    </span>
  )
}

/** Readings newest first, with the change from the session's first reading of each vital. */
export function VitalsHistory({ observations, trials, editable }: VitalsHistoryProps) {
  const { tempUnit } = usePrefs()
  if (observations.length === 0) return <p className="text-sm text-muted-foreground">No vitals recorded in this session.</p>

  const oldestFirst = [...observations].reverse()
  const baseline: Partial<Record<VitalKey, number>> = {}
  for (const def of VITALS) {
    const first = oldestFirst.find((o) => o.vitals[def.key] !== null)
    if (first) baseline[def.key] = first.vitals[def.key]!
  }
  const show = (key: VitalKey, v: number) => (key === 'tempC' && tempUnit === 'F' ? cToF(v) : v)
  const trialById = new Map(trials.map((t) => [t.id, t]))

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">Vitals readings, newest first, with change from the first reading in brackets</caption>
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="py-1.5 pr-3 font-medium">Time</th>
            {VITALS.map((v) => (
              <th key={v.key} scope="col" className="py-1.5 pr-3 font-medium">
                {v.label}
              </th>
            ))}
            <th scope="col" className="py-1.5 pr-3 font-medium">Signs</th>
            <th scope="col" className="py-1.5 pr-3 font-medium">Linked trial</th>
            <th scope="col" className="py-1.5 font-medium"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {observations.map((o) => {
            const linked = o.linkedTrialId ? trialById.get(o.linkedTrialId) : undefined
            return (
              <tr key={o.id} className="border-t align-top">
                <td className="py-1.5 pr-3 tabular-nums">{formatTime(o.t)}</td>
                {VITALS.map((def) => {
                  const v = o.vitals[def.key]
                  const warned = o.acceptedWarnings.includes(def.key)
                  return (
                    <td key={def.key} className="py-1.5 pr-3 tabular-nums">
                      {v === null ? (
                        '—'
                      ) : (
                        <>
                          <span className={warned ? 'font-semibold text-warning' : undefined}>{show(def.key, v)}</span>
                          {warned && <span className="sr-only"> (outside usual range, accepted)</span>}
                          {baseline[def.key] !== undefined && <Delta value={show(def.key, v) - show(def.key, baseline[def.key]!)} />}
                        </>
                      )}
                    </td>
                  )
                })}
                <td className="py-1.5 pr-3">{o.signs.map((s) => labelOf(PHYS_SIGN_BY_ID, s)).join(', ') || '—'}</td>
                <td className="py-1.5 pr-3 text-xs">{linked ? `${formatTime(linked.t)} ${describeTrial(linked)}` : '—'}</td>
                <td className="py-1 text-right">
                  {editable && (
                    <IconButton
                      className="text-destructive"
                      label={`Delete vitals reading at ${formatTime(o.t)}`}
                      tooltip="Delete reading (can be undone)"
                      onPress={async () => {
                        await softDeleteRecord('physObservations', o.id)
                        toastWithUndo('Vitals reading deleted', () => restoreRecord('physObservations', o.id))
                      }}
                    >
                      <Trash2Icon />
                    </IconButton>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
