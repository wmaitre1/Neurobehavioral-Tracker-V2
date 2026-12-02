import { useEffect } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { StimulusTrial } from '@/domain/schemas'
import { formatTime } from '@/lib/format'
import { ResponsePicker } from './response-picker'
import { SitePicker } from './site-picker'
import { StimulusPicker } from './stimulus-picker'
import { updateStimulusTrial } from './trial-actions'
import { draftFromTrial, isComplete, useTrialDraft } from './trial-draft'
import { TrialOptions } from './trial-options'

interface EditTrialDialogProps {
  trial: StimulusTrial | null
  onClose: () => void
}

/** Edits a saved stimulus trial with the same pickers as the composer. */
export function EditTrialDialog({ trial, onClose }: EditTrialDialogProps) {
  const { draft, update, reset } = useTrialDraft()

  useEffect(() => {
    if (trial) reset(draftFromTrial(trial))
  }, [trial, reset])

  const save = async () => {
    if (!trial || !isComplete(draft)) return
    await updateStimulusTrial(trial, draft)
    toast.success('Trial updated')
    onClose()
  }

  return (
    <Dialog isOpen={trial !== null} onOpenChange={(open) => !open && onClose()} className="max-h-[90dvh] overflow-y-auto sm:max-w-5xl">
      <DialogHeader>
        <DialogTitle>Edit trial{trial && ` from ${formatTime(trial.t)}`}</DialogTitle>
      </DialogHeader>
      <div className="grid gap-5 lg:grid-cols-3">
        <StimulusPicker value={draft.stimulus} onChange={(stimulus) => update({ stimulus })} />
        <SitePicker stimulus={draft.stimulus} value={draft.site} onChange={(site) => update({ site })} />
        <ResponsePicker value={draft.response} onChange={(response) => update({ response })} />
      </div>
      <TrialOptions draft={draft} onChange={update} />
      <DialogFooter>
        <Button variant="outline" onPress={onClose}>
          Cancel
        </Button>
        <Button isDisabled={!isComplete(draft)} onPress={() => void save()}>
          Save changes
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
