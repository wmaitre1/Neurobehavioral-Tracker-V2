import { Link } from 'react-router'
import { PlayIcon } from 'lucide-react'
import { ConfounderChips } from '@/components/confounder-chips'
import { EmptyState } from '@/components/empty-state'
import { Badge } from '@/components/ui/badge'
import { LinkButton } from '@/components/ui/button'
import { useSessions, useSessionTrialCounts } from '@/db/queries'
import { POSITION_BY_ID, labelOf } from '@/domain/vocab'
import { formatDateTime, formatTime } from '@/lib/format'
import { usePatientContext } from './patient-context'

export function PatientSessionsPage() {
  const { patient } = usePatientContext()
  const sessions = useSessions(patient.id)
  const counts = useSessionTrialCounts(patient.id)
  const openSession = sessions?.find((s) => s.status === 'open')

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <LinkButton href={`#/patients/${patient.id}/sessions/new`}>
          <PlayIcon /> Start session
        </LinkButton>
        {openSession && (
          <LinkButton variant="outline" href={`#/sessions/${openSession.id}/stimuli`}>
            Resume open session ({formatTime(openSession.start)})
          </LinkButton>
        )}
      </div>

      {sessions?.length === 0 ? (
        <EmptyState
          title="No sessions yet"
          action={
            <LinkButton href={`#/patients/${patient.id}/sessions/new`}>
              <PlayIcon /> Start first session
            </LinkButton>
          }
        >
          A session holds one bedside assessment: its setup and confounders, then the stimulus, command and vitals
          trials you log.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <caption className="sr-only">Sessions for {patient.code}, newest first</caption>
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">Started</th>
                <th scope="col" className="px-3 py-2 font-medium">Clinician</th>
                <th scope="col" className="px-3 py-2 font-medium">Position</th>
                <th scope="col" className="px-3 py-2 font-medium">Eye state &amp; confounders</th>
                <th scope="col" className="px-3 py-2 font-medium">Trials</th>
                <th scope="col" className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions?.map((s) => {
                const c = counts?.get(s.id)
                return (
                  <tr key={s.id} className="relative border-t align-top transition-colors hover:bg-muted/60">
                    <th scope="row" className="px-3 py-2 text-left font-normal">
                      <Link to={`/sessions/${s.id}`} className="font-medium text-primary underline-offset-2 hover:underline after:absolute after:inset-0 after:content-['']">
                        {formatDateTime(s.start)}
                      </Link>
                    </th>
                    <td className="px-3 py-2">
                      {s.discipline}
                      {s.clinician && ` · ${s.clinician}`}
                    </td>
                    <td className="px-3 py-2">{labelOf(POSITION_BY_ID, s.position)}</td>
                    <td className="px-3 py-2">
                      <ConfounderChips eyeState={s.eyeState} confounders={s.confounders} size="sm" />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {c?.stimulus ?? 0} stimulus · {c?.command ?? 0} command
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant={s.status === 'open' ? 'default' : 'secondary'}>{s.status === 'open' ? 'Open' : 'Closed'}</Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
