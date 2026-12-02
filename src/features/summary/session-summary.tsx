import { PrinterIcon } from 'lucide-react'
import { ConfounderChips } from '@/components/confounder-chips'
import { NonDiagnosticNote } from '@/components/non-diagnostic-note'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { useCommandTrials, usePhysObservations, useStimulusTrials } from '@/db/queries'
import { sessionMetrics, tenTrialBlockSeconds } from '@/domain/metrics'
import { INJURY_BY_ID, MODALITY_BY_ID, POSITION_BY_ID, labelOf, type ModalityId } from '@/domain/vocab'
import { CommandTallies } from '@/features/commands/command-tallies'
import { useSessionContext } from '@/features/sessions/session-context'
import { SessionTrialLog } from '@/features/stimuli/session-trial-log'
import { VitalsHistory } from '@/features/vitals/vitals-history'
import { formatDateTime, formatTime } from '@/lib/format'
import { formatRate } from '@/features/trends/format-rate'

/** One-page session summary. "Print / Save as PDF" uses the browser's print dialog. */
export function SessionSummary() {
  const { session, patient } = useSessionContext()
  const stim = useStimulusTrials(session.id) ?? []
  const cmd = useCommandTrials(session.id) ?? []
  const phys = usePhysObservations(session.id) ?? []
  const metrics = sessionMetrics(session, stim, cmd)
  const blockSeconds = tenTrialBlockSeconds(stim)

  return (
    <div className="flex flex-col gap-4 print:gap-3 print:text-[11px]">
      <div className="no-print flex justify-end">
        <Button variant="outline" onPress={() => window.print()}>
          <PrinterIcon /> Print / Save as PDF
        </Button>
      </div>

      <Section title={`Session summary · ${patient.code}`}>
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[max-content_1fr] print:text-[11px]">
          <dt className="text-muted-foreground">Injury</dt>
          <dd>{labelOf(INJURY_BY_ID, patient.injury)}</dd>
          <dt className="text-muted-foreground">Session</dt>
          <dd>
            {formatDateTime(session.start)}
            {session.end && ` – ${formatTime(session.end)}`} ({session.status})
          </dd>
          <dt className="text-muted-foreground">Clinician</dt>
          <dd>
            {session.discipline}
            {session.clinician && ` · ${session.clinician}`}
          </dd>
          <dt className="text-muted-foreground">Position</dt>
          <dd>{labelOf(POSITION_BY_ID, session.position)}</dd>
          <dt className="text-muted-foreground">Eye state &amp; confounders</dt>
          <dd>
            <ConfounderChips eyeState={session.eyeState} confounders={session.confounders} />
          </dd>
          {session.notes && (
            <>
              <dt className="text-muted-foreground">Notes</dt>
              <dd className="whitespace-pre-wrap">{session.notes}</dd>
            </>
          )}
        </dl>
      </Section>

      <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
        <Section title="Observed response rate">
          <ul className="text-sm print:text-[11px]">
            <li className="flex justify-between border-b py-1">
              <span className="font-medium">All stimulus trials</span>
              <span className="tabular-nums">{formatRate(metrics.responseRateOverall)}</span>
            </li>
            {Object.entries(metrics.responseRateByModality).map(([m, rate]) => (
              <li key={m} className="flex justify-between border-b py-1 last:border-0">
                <span>{MODALITY_BY_ID[m as ModalityId]?.label}</span>
                <span className="tabular-nums">{formatRate(rate)}</span>
              </li>
            ))}
          </ul>
          {blockSeconds !== null && (
            <p className="mt-2 text-xs text-muted-foreground">
              First 10 stimulus trials logged in {Math.floor(blockSeconds / 60)} min {blockSeconds % 60} s.
            </p>
          )}
        </Section>
        <Section title="Command following">
          <CommandTallies trials={cmd} />
          {cmd.length === 0 && <p className="text-sm text-muted-foreground">No command trials.</p>}
          {cmd.length > 0 && (
            <p className="mt-2 text-sm">
              Overall: <span className="tabular-nums">{formatRate(metrics.commandCorrect)}</span> correct
              {metrics.commandEquivocal > 0 && ` · ${metrics.commandEquivocal} equivocal`}
            </p>
          )}
        </Section>
      </div>

      <Section title={`Stimulus trials (${stim.length})`}>
        <SessionTrialLog sessionId={session.id} trials={stim} editable={false} />
      </Section>
      <Section title={`Vitals (${phys.length})`}>
        <VitalsHistory observations={phys} trials={stim} editable={false} />
      </Section>
      <NonDiagnosticNote />
      <p className="hidden text-[10px] text-muted-foreground print:block">
        Printed {formatDateTime(new Date().toISOString())} · Neurobehavioral Tracker V2 test build · demo data only
      </p>
    </div>
  )
}
