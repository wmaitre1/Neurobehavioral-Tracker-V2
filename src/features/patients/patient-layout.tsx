import { Outlet, useLocation, useParams } from 'react-router'
import { NotFound } from '@/app/not-found'
import { PageHeader } from '@/components/page-header'
import { PageSkeleton } from '@/components/skeleton'
import { RouteTabs } from '@/components/route-tabs'
import { usePatient } from '@/db/queries'
import { INJURY_BY_ID, labelOf } from '@/domain/vocab'
import { formatDate } from '@/lib/format'
import type { PatientOutletContext } from './patient-context'
import { PatientActions } from './patient-actions'

export function PatientLayout() {
  const { patientId } = useParams()
  const patient = usePatient(patientId)
  const { pathname } = useLocation()

  if (patient === undefined) return <PageSkeleton />
  if (patient === null || patient.deletedAt) return <NotFound what="patient" />

  const base = `/patients/${patient.id}`
  const selected = pathname.endsWith('/trends') ? 'trends' : pathname.endsWith('/crsr') ? 'crsr' : 'sessions'
  const context: PatientOutletContext = { patient }

  return (
    <>
      <PageHeader
        title={<span className="font-mono">{patient.code}</span>}
        description={
          <>
            {labelOf(INJURY_BY_ID, patient.injury)}
            {patient.onsetDate && <> · onset {formatDate(patient.onsetDate)}</>}
          </>
        }
        actions={<PatientActions patient={patient} />}
      />
      <RouteTabs
        label={`${patient.code} views`}
        selected={selected}
        tabs={[
          { id: 'sessions', label: 'Sessions', to: base },
          { id: 'trends', label: 'Trends', to: `${base}/trends` },
          { id: 'crsr', label: 'CRS-R', to: `${base}/crsr` },
        ]}
      >
        <Outlet context={context} />
      </RouteTabs>
    </>
  )
}
