import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { AsyncButton } from '@/components/async-button'
import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { updateRecord } from '@/db/repo'
import type { Patient, Session } from '@/domain/schemas'
import { clearAllLocalData } from '@/lib/data-io/clear'
import { downloadJsonExport } from '@/lib/data-io/export-json'
import { usePrefs } from '@/lib/prefs'

interface EndSessionDialogProps {
  session: Session
  patient: Patient
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Ends the session, then makes exporting the natural next step, because
 * hospital computers may wipe browser storage at log-off.
 */
export function EndSessionDialog({ session, patient, isOpen, onOpenChange }: EndSessionDialogProps) {
  const { clearOnEndSession } = usePrefs()
  const navigate = useNavigate()
  const [exported, setExported] = useState(false)

  const close = async () => {
    if (session.status === 'open') {
      await updateRecord('sessions', session.id, { status: 'closed', end: new Date().toISOString() })
    }
  }

  const exportPatient = async () => {
    await close()
    const filename = await downloadJsonExport(patient.id)
    setExported(true)
    toast.success(`Downloaded ${filename}`)
  }

  const finish = async () => {
    await close()
    onOpenChange(false)
    toast.success('Session ended')
    navigate(`/patients/${patient.id}`)
  }

  const finishAndClear = async () => {
    await close()
    await clearAllLocalData()
    onOpenChange(false)
    toast.success('Session ended and local data cleared')
    navigate('/')
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>End this session?</DialogTitle>
        <DialogDescription>
          The session will be closed. You can reopen it later to add or correct trials.
        </DialogDescription>
      </DialogHeader>
      <p className="text-sm">
        Export a copy now: some hospital computers erase browser data when you log off.
      </p>
      <div className="flex flex-wrap gap-2">
        <AsyncButton variant={exported ? 'outline' : 'default'} onPress={exportPatient} pendingLabel="Exporting…">
          {exported ? 'Exported ✓' : `Export ${patient.code}`}
        </AsyncButton>
        <Button
          variant="outline"
          onPress={async () => {
            await close()
            onOpenChange(false)
            navigate(`/sessions/${session.id}/summary`)
            setTimeout(() => window.print(), 300)
          }}
        >
          Print summary
        </Button>
      </div>
      <DialogFooter>
        <Button variant="outline" onPress={() => onOpenChange(false)}>
          Keep working
        </Button>
        {clearOnEndSession ? (
          <AsyncButton variant="destructive" onPress={finishAndClear}>
            End and clear this computer
          </AsyncButton>
        ) : (
          <AsyncButton onPress={finish}>End session</AsyncButton>
        )}
      </DialogFooter>
    </Dialog>
  )
}
