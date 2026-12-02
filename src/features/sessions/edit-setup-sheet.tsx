import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Sheet, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { updateRecord } from '@/db/repo'
import { ValidationError, type FieldIssue } from '@/db/validation-error'
import type { Session } from '@/domain/schemas'
import { toSessionInput, valuesFromSession, type SessionFormValues } from './session-form-values'
import { friendlyIssues, SessionSetupForm } from './session-setup-form'

interface EditSetupSheetProps {
  session: Session
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

/** Edits session setup in a side panel so the trial log stays visible. */
export function EditSetupSheet({ session, isOpen, onOpenChange }: EditSetupSheetProps) {
  const [values, setValues] = useState<SessionFormValues>(() => valuesFromSession(session))
  const [issues, setIssues] = useState<FieldIssue[]>([])

  useEffect(() => {
    if (isOpen) {
      setValues(valuesFromSession(session))
      setIssues([])
    }
  }, [isOpen, session])

  const save = async () => {
    try {
      await updateRecord('sessions', session.id, toSessionInput(values))
      toast.success('Session setup updated')
      onOpenChange(false)
    } catch (error) {
      if (error instanceof ValidationError) setIssues(friendlyIssues(error.issues))
      else throw error
    }
  }

  return (
    <Sheet isOpen={isOpen} onOpenChange={onOpenChange} side="right" className="w-full overflow-y-auto data-[side=right]:sm:max-w-2xl">
      <SheetHeader>
        <SheetTitle>Edit session setup</SheetTitle>
        <SheetDescription>Changes are recorded in the change history.</SheetDescription>
      </SheetHeader>
      <div className="px-4 pb-6">
        <SessionSetupForm
          values={values}
          onChange={setValues}
          issues={issues}
          onSubmit={() => void save()}
          footer={
            <>
              <Button type="submit">Save changes</Button>
              <Button variant="outline" onPress={() => onOpenChange(false)}>
                Cancel
              </Button>
            </>
          }
        />
      </div>
    </Sheet>
  )
}
