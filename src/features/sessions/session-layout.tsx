import { Outlet, useLocation, useParams } from 'react-router'
import { NotFound } from '@/app/not-found'
import { RouteTabs } from '@/components/route-tabs'
import { PageSkeleton } from '@/components/skeleton'
import { usePatient, useSession, useSessionCounts } from '@/db/queries'
import { ContextBar } from './context-bar'
import type { SessionOutletContext } from './session-context'

const TABS = [
  { id: 'stimuli', label: 'Stimuli' },
  { id: 'commands', label: 'Commands' },
  { id: 'vitals', label: 'Vitals' },
  { id: 'summary', label: 'Summary' },
]

export function SessionLayout() {
  const { sessionId } = useParams()
  const session = useSession(sessionId)
  const patient = usePatient(session?.patientId)
  const { pathname } = useLocation()
  const counts = useSessionCounts(sessionId)

  if (session === undefined || (session && patient === undefined)) return <PageSkeleton rows={10} />
  if (!session || session.deletedAt || !patient) return <NotFound what="session" />

  const selected = TABS.find((t) => pathname.endsWith(`/${t.id}`))?.id ?? 'stimuli'
  const context: SessionOutletContext = { session, patient, isOpen: session.status === 'open' }

  return (
    <>
      <h1 className="sr-only">
        Session for {patient.code}
      </h1>
      <ContextBar session={session} patient={patient} />
      <RouteTabs
        label="Session sections"
        selected={selected}
        tabs={TABS.map((t) => ({
          ...t,
          to: `/sessions/${session.id}/${t.id}`,
          count: counts?.[t.id as keyof NonNullable<typeof counts>],
        }))}
      >
        <Outlet context={context} />
      </RouteTabs>
    </>
  )
}
