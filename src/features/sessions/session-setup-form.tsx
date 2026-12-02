import type { ReactNode } from 'react'
import { ChoiceGroup } from '@/components/choice-group'
import { ErrorSummary } from '@/components/error-summary'
import { FormField, issueFor } from '@/components/form-field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { FieldIssue } from '@/db/validation-error'
import { SESSION_NOTES_MAX } from '@/domain/schemas'
import { DISCIPLINES, EYE_STATES, POSITIONS } from '@/domain/vocab'
import { ConfounderFieldsets } from './confounder-fieldsets'
import type { SessionFormValues } from './session-form-values'

const FIELD_IDS: Record<string, string> = {
  clinician: 'session-clinician',
  discipline: 'session-discipline',
  start: 'session-start',
  position: 'session-position',
  eyeState: 'session-eye-state',
  notes: 'session-notes',
}

const FIELD_LABELS: Record<string, string> = {
  clinician: 'Clinician initials',
  discipline: 'Discipline',
  start: 'Start time',
  position: 'Position',
  eyeState: 'Eye state',
  notes: 'Notes',
}

interface SessionSetupFormProps {
  values: SessionFormValues
  onChange: (values: SessionFormValues) => void
  issues: FieldIssue[]
  onSubmit: () => void
  /** Buttons rendered at the end of the form. */
  footer: ReactNode
}

/** Session setup fields, shared by "Start session" and "Edit setup". */
export function SessionSetupForm({ values, onChange, issues, onSubmit, footer }: SessionSetupFormProps) {
  const set = <K extends keyof SessionFormValues>(key: K, value: SessionFormValues[K]) => onChange({ ...values, [key]: value })

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <ErrorSummary issues={issues} fieldIds={FIELD_IDS} fieldLabels={FIELD_LABELS} />

      <div className="grid gap-4 sm:grid-cols-[8rem_1fr_14rem]">
        <FormField id={FIELD_IDS.clinician} label="Your initials" error={issueFor(issues, 'clinician')}>
          <Input
            className="uppercase"
            maxLength={4}
            autoComplete="off"
            value={values.clinician}
            onChange={(e) => set('clinician', e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase())}
          />
        </FormField>
        <div id={FIELD_IDS.discipline} tabIndex={-1}>
          <ChoiceGroup
            label="Discipline"
            options={DISCIPLINES.map((d) => ({ id: d.id, label: d.label }))}
            value={values.discipline}
            onChange={(v) => set('discipline', v)}
            isRequired
          />
        </div>
        <FormField id={FIELD_IDS.start} label="Start time" error={issueFor(issues, 'start')}>
          <Input type="datetime-local" value={values.start} onChange={(e) => set('start', e.target.value)} />
        </FormField>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div id={FIELD_IDS.position} tabIndex={-1}>
          <ChoiceGroup
            label="Position"
            options={POSITIONS.map((p) => ({ id: p.id, label: p.label }))}
            value={values.position}
            onChange={(v) => set('position', v)}
            isRequired
          />
        </div>
        <div id={FIELD_IDS.eyeState} tabIndex={-1}>
          <ChoiceGroup
            label="Eye state at start"
            description="Choose one."
            options={EYE_STATES.map((e) => ({ id: e.id, label: e.label }))}
            value={values.eyeState}
            onChange={(v) => set('eyeState', v)}
          />
        </div>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">Confounders present</legend>
        <ConfounderFieldsets value={values.confounders} onChange={(v) => set('confounders', v)} />
      </fieldset>

      <FormField
        id={FIELD_IDS.notes}
        label="Session notes (optional)"
        hint={`No names, initials, dates of birth or other identifiers. ${values.notes.length}/${SESSION_NOTES_MAX}`}
        error={issueFor(issues, 'notes')}
      >
        <Textarea rows={3} maxLength={SESSION_NOTES_MAX} value={values.notes} onChange={(e) => set('notes', e.target.value)} />
      </FormField>

      <div className="flex flex-wrap gap-2">{footer}</div>
    </form>
  )
}

/** Adds friendly messages for required choices the schema reports as invalid enums. */
export function friendlyIssues(issues: FieldIssue[]): FieldIssue[] {
  const required: Record<string, string> = {
    discipline: 'Choose a discipline',
    position: 'Choose a position',
    start: 'Enter a valid start time',
  }
  return issues.map((i) => (required[i.path] ? { ...i, message: required[i.path] } : i))
}
