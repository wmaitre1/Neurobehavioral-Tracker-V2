import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DownloadIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { AsyncButton } from '@/components/async-button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Button } from '@/components/ui/button'
import { useSessions } from '@/db/queries'
import { deletePatientCascade } from '@/db/repo'
import type { Patient } from '@/domain/schemas'
import { downloadJsonExport } from '@/lib/data-io/export-json'
import { plural } from '@/lib/format'

/** Export or permanently delete one patient. */
export function PatientActions({ patient }: { patient: Patient }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const sessions = useSessions(patient.id)
  const navigate = useNavigate()

  const exportPatient = async () => {
    const filename = await downloadJsonExport(patient.id)
    toast.success(`Downloaded ${filename}`)
  }

  return (
    <>
      <AsyncButton variant="outline" onPress={exportPatient} pendingLabel="Exporting…">
        <DownloadIcon /> Export patient
      </AsyncButton>
      <Button variant="ghost" className="text-destructive" onPress={() => setConfirmOpen(true)}>
        <Trash2Icon /> Delete patient
      </Button>
      <ConfirmDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={`Delete ${patient.code}?`}
        destructive
        confirmLabel="Delete patient"
        secondary={{ label: 'Export first', onPress: exportPatient }}
        onConfirm={async () => {
          await deletePatientCascade(patient.id)
          toast.success(`${patient.code} deleted`)
          navigate('/')
        }}
      >
        This permanently deletes {patient.code} and {plural(sessions?.length ?? 0, 'session')}, with all their trials,
        vitals, CRS-R entries and change history. It can't be undone.
      </ConfirmDialog>
    </>
  )
}
