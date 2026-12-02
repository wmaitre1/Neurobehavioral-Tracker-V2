import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ActivityIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { IconButton } from '@/components/icon-button'
import type { StimulusTrial } from '@/domain/schemas'
import { LATENCY_BY_ID, RESPONSE_BY_ID, SITE_BY_ID, STIMULUS_BY_ID, labelOf } from '@/domain/vocab'
import { formatTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { EditTrialDialog } from './edit-trial-dialog'
import { deleteStimulusTrial } from './trial-actions'

interface SessionTrialLogProps {
  sessionId: string
  trials: StimulusTrial[]
  editable: boolean
  /** Id of the trial saved most recently, highlighted briefly. */
  highlightId?: string | null
}

/** "This session" list, newest first, with inline Edit / Delete / Link vitals. */
export function SessionTrialLog({ sessionId, trials, editable, highlightId }: SessionTrialLogProps) {
  const [editing, setEditing] = useState<StimulusTrial | null>(null)
  const navigate = useNavigate()

  if (trials.length === 0) {
    return <p className="text-sm text-muted-foreground">No stimulus trials yet in this session.</p>
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Stimulus trials in this session, newest first</caption>
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="py-1.5 pr-3 font-medium">#</th>
              <th scope="col" className="py-1.5 pr-3 font-medium">Time</th>
              <th scope="col" className="py-1.5 pr-3 font-medium">Stimulus</th>
              <th scope="col" className="py-1.5 pr-3 font-medium">Site</th>
              <th scope="col" className="py-1.5 pr-3 font-medium">Response</th>
              <th scope="col" className="py-1.5 pr-3 font-medium">Latency</th>
              <th scope="col" className="py-1.5 pr-3 font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {trials.map((trial, i) => (
              <tr
                key={trial.id}
                className={cn('border-t transition-colors', trial.id === highlightId && 'bg-primary/10')}
              >
                <td className="py-1.5 pr-3 text-muted-foreground tabular-nums">{trials.length - i}</td>
                <td className="py-1.5 pr-3 tabular-nums">{formatTime(trial.t)}</td>
                <td className="py-1.5 pr-3">
                  {labelOf(STIMULUS_BY_ID, trial.stimulus)}
                  {trial.salient && <span className="ml-1 text-xs text-muted-foreground">(salient)</span>}
                  {trial.repeatIdx > 0 && <span className="ml-1 text-xs text-muted-foreground">×{trial.repeatIdx + 1}</span>}
                </td>
                <td className="py-1.5 pr-3">{labelOf(SITE_BY_ID, trial.site)}</td>
                <td className="py-1.5 pr-3">{labelOf(RESPONSE_BY_ID, trial.response)}</td>
                <td className="py-1.5 pr-3">{trial.latency ? labelOf(LATENCY_BY_ID, trial.latency) : '—'}</td>
                <td className="py-1 pr-1">
                  {editable && (
                    <div className="flex justify-end gap-1">
                      <IconButton label={`Edit trial ${trials.length - i}`} tooltip="Edit trial" onPress={() => setEditing(trial)}>
                        <PencilIcon />
                      </IconButton>
                      <IconButton
                        label={`Record vitals for trial ${trials.length - i}`}
                        tooltip="Record vitals for this trial"
                        onPress={() => navigate(`/sessions/${sessionId}/vitals?trial=${trial.id}`)}
                      >
                        <ActivityIcon />
                      </IconButton>
                      <IconButton
                        className="text-destructive"
                        label={`Delete trial ${trials.length - i}`}
                        tooltip="Delete trial (can be undone)"
                        onPress={() => void deleteStimulusTrial(trial)}
                      >
                        <Trash2Icon />
                      </IconButton>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <EditTrialDialog trial={editing} onClose={() => setEditing(null)} />
    </>
  )
}
