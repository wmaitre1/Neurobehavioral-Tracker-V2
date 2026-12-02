import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { RefreshCwIcon } from 'lucide-react'
import { ChoiceGroup } from '@/components/choice-group'
import { ErrorSummary } from '@/components/error-summary'
import { FormField, issueFor } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/icon-button'
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { db } from '@/db/db'
import { createRecord } from '@/db/repo'
import { ValidationError, type FieldIssue } from '@/db/validation-error'
import { generatePatientCode } from '@/domain/derive'
import { INJURY_TYPES } from '@/domain/vocab'

interface NewPatientDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

const FIELD_IDS = { injury: 'new-patient-injury', onsetDate: 'new-patient-onset' }
const FIELD_LABELS = { injury: 'Injury type', onsetDate: 'Onset date' }

/** Creates a patient with a generated demo code. No name or initials are collected. */
export function NewPatientDialog({ isOpen, onOpenChange }: NewPatientDialogProps) {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [injury, setInjury] = useState<string | null>(null)
  const [onsetDate, setOnsetDate] = useState('')
  const [issues, setIssues] = useState<FieldIssue[]>([])

  const regenerate = async () => {
    const existing = new Set((await db.patients.toArray()).map((p) => p.code))
    setCode(generatePatientCode(existing))
  }

  useEffect(() => {
    if (!isOpen) return
    setInjury(null)
    setOnsetDate('')
    setIssues([])
    void regenerate()
  }, [isOpen])

  const submit = async () => {
    if (!injury) {
      setIssues([{ path: 'injury', message: 'Choose an injury type' }])
      return
    }
    try {
      const patient = await createRecord('patients', {
        code,
        injury: injury as (typeof INJURY_TYPES)[number]['id'],
        onsetDate: onsetDate || null,
      })
      onOpenChange(false)
      navigate(`/patients/${patient.id}`)
    } catch (error) {
      if (error instanceof ValidationError) setIssues(error.issues)
      else throw error
    }
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>New demo patient</DialogTitle>
        <DialogDescription>Patients are identified only by a generated code. Never enter a name or initials.</DialogDescription>
      </DialogHeader>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <ErrorSummary issues={issues} fieldIds={FIELD_IDS} fieldLabels={FIELD_LABELS} />
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Patient code</span>
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-sm" aria-live="polite">
            {code}
          </span>
          <IconButton label="Generate a different code" onPress={() => void regenerate()}>
            <RefreshCwIcon />
          </IconButton>
        </div>
        <div id={FIELD_IDS.injury} tabIndex={-1}>
          <ChoiceGroup
            label="Injury type"
            options={INJURY_TYPES.map((o) => ({ id: o.id, label: o.label }))}
            value={injury}
            onChange={setInjury}
            isRequired
          />
        </div>
        <FormField id={FIELD_IDS.onsetDate} label="Onset date (optional)" error={issueFor(issues, 'onsetDate')}>
          <Input type="date" className="max-w-48" value={onsetDate} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setOnsetDate(e.target.value)} />
        </FormField>
        <DialogFooter>
          <Button variant="outline" onPress={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit">Create patient</Button>
        </DialogFooter>
      </form>
    </Dialog>
  )
}
