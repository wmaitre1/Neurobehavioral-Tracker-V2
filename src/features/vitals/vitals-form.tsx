import { useState } from 'react'
import { Checkbox as AriaCheckbox, CheckboxGroup, Label } from 'react-aria-components'
import { CheckIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ErrorSummary } from '@/components/error-summary'
import { FormField, issueFor } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createRecord } from '@/db/repo'
import { ValidationError, type FieldIssue } from '@/db/validation-error'
import { softWarnings } from '@/domain/derive'
import type { PhysObservation, Session, StimulusTrial, Vitals } from '@/domain/schemas'
import { cToF, PHYS_SIGNS, VITALS, type VitalKey } from '@/domain/vocab'
import { fromLocalInputValue, toLocalInputValue } from '@/lib/format'
import { usePrefs } from '@/lib/prefs'
import { cn } from '@/lib/utils'
import { describeTrial } from '@/features/stimuli/trial-draft'
import { formatTime } from '@/lib/format'
import { SoftWarningPanel } from './soft-warning-panel'
import { EMPTY_INPUTS, parseVitalInputs, type VitalInputs } from './vitals-form-values'

const fieldId = (key: string) => `vital-${key}`
const FIELD_IDS: Record<string, string> = Object.fromEntries(VITALS.map((v) => [`vitals.${v.key}`, fieldId(v.key)]))
FIELD_IDS.vitals = fieldId('hr')
const FIELD_LABELS: Record<string, string> = Object.fromEntries(VITALS.map((v) => [`vitals.${v.key}`, v.label]))

interface VitalsFormProps {
  session: Session
  trials: StimulusTrial[]
  initialLinkedTrialId: string | null
}

export function VitalsForm({ session, trials, initialLinkedTrialId }: VitalsFormProps) {
  const { tempUnit } = usePrefs()
  const [inputs, setInputs] = useState<VitalInputs>(EMPTY_INPUTS)
  const [signs, setSigns] = useState<string[]>([])
  const [measuredAt, setMeasuredAt] = useState(() => toLocalInputValue(new Date().toISOString()))
  const [linkedTrialId, setLinkedTrialId] = useState<string | null>(initialLinkedTrialId)
  const [issues, setIssues] = useState<FieldIssue[]>([])
  const [pending, setPending] = useState<{ vitals: Vitals; warnings: VitalKey[] } | null>(null)

  const reset = () => {
    setInputs(EMPTY_INPUTS)
    setSigns([])
    setLinkedTrialId(null)
    setMeasuredAt(toLocalInputValue(new Date().toISOString()))
    setIssues([])
    setPending(null)
  }

  const write = async (vitals: Vitals, accepted: VitalKey[]) => {
    try {
      await createRecord('physObservations', {
        sessionId: session.id,
        patientId: session.patientId,
        t: fromLocalInputValue(measuredAt) ?? new Date().toISOString(),
        vitals,
        signs: signs as PhysObservation['signs'],
        linkedTrialId,
        acceptedWarnings: accepted,
      })
      toast.success('Vitals saved')
      reset()
      document.getElementById(fieldId('hr'))?.focus()
    } catch (error) {
      setPending(null)
      if (error instanceof ValidationError) setIssues(error.issues)
      else throw error
    }
  }

  const submit = async () => {
    const { vitals, issues: parseIssues } = parseVitalInputs(inputs, tempUnit)
    if (parseIssues.length) {
      setIssues(parseIssues)
      return
    }
    setIssues([])
    const warnings = softWarnings(vitals)
    if (warnings.length) {
      setPending({ vitals, warnings })
      return
    }
    await write(vitals, [])
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        void submit()
      }}
    >
      <ErrorSummary issues={issues} fieldIds={FIELD_IDS} fieldLabels={FIELD_LABELS} />

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {VITALS.map((def) => {
          const unit = def.key === 'tempC' ? `°${tempUnit}` : def.unit
          const placeholder =
            def.key === 'tempC' && tempUnit === 'F' ? `${cToF(def.soft[0])}–${cToF(def.soft[1])}` : `${def.soft[0]}–${def.soft[1]}`
          return (
            <FormField key={def.key} id={fieldId(def.key)} label={`${def.label} (${unit})`} error={issueFor(issues, `vitals.${def.key}`)}>
              <Input
                inputMode="decimal"
                autoComplete="off"
                placeholder={placeholder}
                value={inputs[def.key]}
                onChange={(e) => setInputs({ ...inputs, [def.key]: e.target.value })}
              />
            </FormField>
          )
        })}
      </div>

      <CheckboxGroup value={signs} onChange={setSigns} className="flex flex-col gap-1.5">
        <Label className="text-sm font-semibold">Observed with stimulation</Label>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3 lg:grid-cols-5">
          {PHYS_SIGNS.map((sign) => (
            <AriaCheckbox key={sign.id} value={sign.id} className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-muted">
              {({ isSelected }) => (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input',
                      isSelected && 'border-primary bg-primary text-primary-foreground',
                    )}
                  >
                    {isSelected && <CheckIcon className="size-3.5" />}
                  </span>
                  {sign.label}
                </>
              )}
            </AriaCheckbox>
          ))}
        </div>
      </CheckboxGroup>

      <div className="grid gap-3 sm:grid-cols-[14rem_1fr]">
        <FormField id="vitals-measured-at" label="Measured at">
          <Input type="datetime-local" value={measuredAt} onChange={(e) => setMeasuredAt(e.target.value)} />
        </FormField>
        <FormField id="vitals-linked-trial" label="Linked stimulus trial (optional)" hint="The trial that prompted this reading.">
          <select
            className="h-8 max-w-md rounded-lg border border-input bg-background px-2 text-sm"
            value={linkedTrialId ?? ''}
            onChange={(e) => setLinkedTrialId(e.target.value || null)}
          >
            <option value="">None</option>
            {trials.slice(0, 30).map((t) => (
              <option key={t.id} value={t.id}>
                {formatTime(t.t)} · {describeTrial(t)}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      {pending ? (
        <SoftWarningPanel
          warnings={pending.warnings}
          vitals={pending.vitals}
          tempUnit={tempUnit}
          onAccept={() => void write(pending.vitals, pending.warnings)}
          onCancel={() => {
            setPending(null)
            document.getElementById(fieldId(pending.warnings[0]))?.focus()
          }}
        />
      ) : (
        <div>
          <Button type="submit" className="h-10 px-4">
            Save vitals
          </Button>
        </div>
      )}
    </form>
  )
}
