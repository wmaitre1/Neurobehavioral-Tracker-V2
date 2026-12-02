import { useSearchParams } from 'react-router'
import { Section } from '@/components/section'
import { usePhysObservations, useStimulusTrials } from '@/db/queries'
import { ClosedSessionNotice } from '@/features/sessions/closed-session-notice'
import { useSessionContext } from '@/features/sessions/session-context'
import { VitalsForm } from './vitals-form'
import { VitalsHistory } from './vitals-history'

export function VitalsPanel() {
  const { session, isOpen } = useSessionContext()
  const [params] = useSearchParams()
  const observations = usePhysObservations(session.id) ?? []
  const trials = useStimulusTrials(session.id) ?? []
  const linkedFromUrl = params.get('trial')

  return (
    <div className="flex flex-col gap-4">
      {!isOpen && <ClosedSessionNotice />}
      {isOpen && (
        <Section title="Record vitals" description="Leave any vital blank if it wasn't measured.">
          <VitalsForm key={linkedFromUrl ?? 'none'} session={session} trials={trials} initialLinkedTrialId={linkedFromUrl} />
        </Section>
      )}
      <Section title={`Readings this session (${observations.length})`}>
        <VitalsHistory observations={observations} trials={trials} editable={isOpen} />
      </Section>
    </div>
  )
}
