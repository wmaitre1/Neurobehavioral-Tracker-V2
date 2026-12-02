import { useState } from 'react'
import { toast } from 'sonner'
import { ErrorSummary } from '@/components/error-summary'
import { FormField, issueFor } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createRecord } from '@/db/repo'
import { ValidationError, type FieldIssue } from '@/db/validation-error'
import { CRSR_SUBSCALES, CRSR_TOTAL_MAX, crsrTotal, type CrsrScores, type CrsrSubscaleKey } from '@/domain/vocab'
import { fromLocalInputValue, toLocalInputValue } from '@/lib/format'
import { getPrefs } from '@/lib/prefs'

type ScoreInputs = Record<CrsrSubscaleKey, string>
const EMPTY: ScoreInputs = { auditory: '', visual: '', motor: '', oromotor: '', communication: '', arousal: '' }

const FIELD_IDS: Record<string, string> = {
  administeredAt: 'crsr-at',
  administeredBy: 'crsr-by',
  ...Object.fromEntries(CRSR_SUBSCALES.map((s) => [s.key, `crsr-${s.key}`])),
}
const FIELD_LABELS: Record<string, string> = {
  administeredAt: 'Administered at',
  administeredBy: 'Administered by',
  ...Object.fromEntries(CRSR_SUBSCALES.map((s) => [s.key, s.label])),
}

function parseScores(inputs: ScoreInputs): { scores: CrsrScores; issues: FieldIssue[] } {
  const issues: FieldIssue[] = []
  const scores = {} as CrsrScores
  for (const s of CRSR_SUBSCALES) {
    const raw = inputs[s.key].trim()
    if (raw === '') {
      scores[s.key] = null
      continue
    }
    const n = Number(raw)
    if (!Number.isInteger(n)) issues.push({ path: s.key, message: `${s.label} must be a whole number from 0 to ${s.max}` })
    else if (n < 0 || n > s.max) issues.push({ path: s.key, message: `${s.label} must be between 0 and ${s.max}` })
    scores[s.key] = Number.isInteger(n) ? n : null
  }
  return { scores, issues }
}

/** Records scores from a separately administered CRS-R. Subscale maxima are enforced. */
export function CrsrForm({ patientId }: { patientId: string }) {
  const [inputs, setInputs] = useState<ScoreInputs>(EMPTY)
  const [administeredAt, setAdministeredAt] = useState(() => toLocalInputValue(new Date().toISOString()))
  const [administeredBy, setAdministeredBy] = useState(() => getPrefs().clinician)
  const [issues, setIssues] = useState<FieldIssue[]>([])

  const { scores, issues: liveIssues } = parseScores(inputs)
  const total = liveIssues.length === 0 ? crsrTotal(scores) : null
  const entered = CRSR_SUBSCALES.filter((s) => inputs[s.key].trim() !== '').length

  const submit = async () => {
    if (liveIssues.length) {
      setIssues(liveIssues)
      return
    }
    try {
      await createRecord('crsrEntries', {
        patientId,
        administeredAt: fromLocalInputValue(administeredAt) ?? '',
        administeredBy: administeredBy.trim().toUpperCase(),
        ...scores,
        total: crsrTotal(scores),
      })
      toast.success('CRS-R entry saved')
      setInputs(EMPTY)
      setIssues([])
    } catch (error) {
      if (error instanceof ValidationError) {
        setIssues(
          error.issues.map((i) =>
            i.path === 'administeredAt' ? { ...i, message: 'Enter when the CRS-R was administered' } : i,
          ),
        )
      } else throw error
    }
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
      <p className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
        Record scores from a separate standardized CRS-R administration. This app does not administer the CRS-R and
        does not classify level of consciousness.
      </p>
      <ErrorSummary issues={issues} fieldIds={FIELD_IDS} fieldLabels={FIELD_LABELS} />
      <div className="grid gap-3 sm:grid-cols-[14rem_8rem]">
        <FormField id={FIELD_IDS.administeredAt} label="Administered at" error={issueFor(issues, 'administeredAt')}>
          <Input type="datetime-local" value={administeredAt} onChange={(e) => setAdministeredAt(e.target.value)} />
        </FormField>
        <FormField id={FIELD_IDS.administeredBy} label="Administered by" hint="Initials" error={issueFor(issues, 'administeredBy')}>
          <Input
            className="uppercase"
            maxLength={4}
            value={administeredBy}
            onChange={(e) => setAdministeredBy(e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase())}
          />
        </FormField>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Subscale scores</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CRSR_SUBSCALES.map((s) => (
            <FormField
              key={s.key}
              id={FIELD_IDS[s.key]}
              label={
                <>
                  {s.label} <span className="font-normal text-muted-foreground">/ {s.max}</span>
                </>
              }
              error={issueFor(issues, s.key) ?? issueFor(liveIssues, s.key)}
            >
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                max={s.max}
                step={1}
                placeholder="Not done"
                value={inputs[s.key]}
                onChange={(e) => setInputs({ ...inputs, [s.key]: e.target.value })}
              />
            </FormField>
          ))}
        </div>
      </fieldset>

      <p className="text-sm" aria-live="polite">
        {total !== null ? (
          <>
            Total: <strong className="tabular-nums">{total}</strong> / {CRSR_TOTAL_MAX}
          </>
        ) : (
          <span className="text-muted-foreground">
            Incomplete ({entered} of 6 subscales): total not calculated. Blank means "not done", not 0.
          </span>
        )}
      </p>
      <div>
        <Button type="submit" isDisabled={entered === 0}>
          Save CRS-R entry
        </Button>
      </div>
    </form>
  )
}
