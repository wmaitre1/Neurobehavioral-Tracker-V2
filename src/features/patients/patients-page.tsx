import { useState } from 'react'
import { useNavigate } from 'react-router'
import { PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { AsyncButton } from '@/components/async-button'
import { EmptyState } from '@/components/empty-state'
import { PageHeader } from '@/components/page-header'
import { PageSkeleton } from '@/components/skeleton'
import { Button } from '@/components/ui/button'
import { usePatients, usePatientSummaries } from '@/db/queries'
import { loadSamplePatient } from '@/features/settings/load-sample'
import { NewPatientDialog } from './new-patient-dialog'
import { PatientTable } from './patient-table'

export function PatientsPage() {
  const patients = usePatients()
  const summaries = usePatientSummaries()
  const [newOpen, setNewOpen] = useState(false)
  const navigate = useNavigate()

  const loadSample = async () => {
    const id = await loadSamplePatient()
    toast.success('Sample patient added')
    navigate(`/patients/${id}/trends`)
  }

  return (
    <>
      <PageHeader
        title="Patients"
        description="Demo patients stored in this browser."
        actions={
          <>
            <AsyncButton variant="outline" onPress={loadSample} pendingLabel="Adding sample…">
              Load sample patient
            </AsyncButton>
            <Button onPress={() => setNewOpen(true)}>
              <PlusIcon /> New patient
            </Button>
          </>
        }
      />
      {patients === undefined ? (
        <PageSkeleton tabs={false} rows={4} />
      ) : patients.length === 0 ? (
        <EmptyState
          title="No patients yet"
          action={
            <div className="flex gap-2">
              <Button onPress={() => setNewOpen(true)}>
                <PlusIcon /> New patient
              </Button>
              <AsyncButton variant="outline" onPress={loadSample} pendingLabel="Adding sample…">
                Load sample patient
              </AsyncButton>
            </div>
          }
        >
          Create a demo patient to start logging sessions, or load a sample patient to explore the trend charts.
        </EmptyState>
      ) : (
        <PatientTable patients={patients} summaries={summaries} />
      )}
      <NewPatientDialog isOpen={newOpen} onOpenChange={setNewOpen} />
    </>
  )
}
