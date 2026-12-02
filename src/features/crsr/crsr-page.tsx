import { Section } from '@/components/section'
import { useCrsrEntries } from '@/db/queries'
import { usePatientContext } from '@/features/patients/patient-context'
import { CrsrForm } from './crsr-form'
import { CrsrHistory } from './crsr-history'

export function CrsrPage() {
  const { patient } = usePatientContext()
  const entries = useCrsrEntries(patient.id) ?? []
  return (
    <div className="flex flex-col gap-4">
      <Section title="Add CRS-R entry">
        <CrsrForm patientId={patient.id} />
      </Section>
      <Section title={`CRS-R history (${entries.length})`}>
        <CrsrHistory entries={entries} />
      </Section>
    </div>
  )
}
