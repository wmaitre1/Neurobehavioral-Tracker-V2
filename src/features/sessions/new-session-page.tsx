import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { NotFound } from '@/app/not-found'
import { PageHeader } from '@/components/page-header'
import { Section } from '@/components/section'
import { PageSkeleton } from '@/components/skeleton'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { usePatient, useSessions } from '@/db/queries'
import { createRecord } from '@/db/repo'
import { ValidationError, type FieldIssue } from '@/db/validation-error'
import { getPrefs, setPrefs } from '@/lib/prefs'
import { newSessionDefaults, toSessionInput, type SessionFormValues } from './session-form-values'
import { friendlyIssues, SessionSetupForm } from './session-setup-form'

export function NewSessionPage() {
  const { patientId } = useParams()
  const patient = usePatient(patientId)
  const sessions = useSessions(patientId)
  const navigate = useNavigate()
  const last = sessions?.[0] ?? null
  const [duplicate, setDuplicate] = useState(true)
  const [values, setValues] = useState<SessionFormValues | null>(null)
  const [issues, setIssues] = useState<FieldIssue[]>([])

  useEffect(() => {
    if (sessions !== undefined) setValues(newSessionDefaults(last, getPrefs(), duplicate))
    // Recompute defaults only when the duplicate toggle changes or sessions first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duplicate, sessions === undefined])

  if (patient === undefined || values === null) return <PageSkeleton tabs={false} rows={8} />
  if (patient === null) return <NotFound what="patient" />

  const submit = async () => {
    try {
      const session = await createRecord('sessions', {
        ...toSessionInput(values),
        patientId: patient.id,
        status: 'open',
        end: null,
      })
      if (session.clinician) {
        setPrefs({
          clinician: session.clinician,
          disciplineByClinician: { ...getPrefs().disciplineByClinician, [session.clinician]: session.discipline },
        })
      }
      navigate(`/sessions/${session.id}/stimuli`)
    } catch (error) {
      if (error instanceof ValidationError) setIssues(friendlyIssues(error.issues))
      else throw error
    }
  }

  return (
    <>
      <PageHeader title={<>Start session · <span className="font-mono">{patient.code}</span></>} />
      <Section>
        {last && (
          <Switch isSelected={duplicate} onChange={setDuplicate} className="mb-4 gap-2">
            <span className="text-sm">Duplicate the last session's setup (position, confounders)</span>
          </Switch>
        )}
        <SessionSetupForm
          values={values}
          onChange={setValues}
          issues={issues}
          onSubmit={() => void submit()}
          footer={
            <>
              <Button type="submit">Start session</Button>
              <Button variant="outline" onPress={() => navigate(`/patients/${patient.id}`)}>
                Cancel
              </Button>
            </>
          }
        />
      </Section>
    </>
  )
}
