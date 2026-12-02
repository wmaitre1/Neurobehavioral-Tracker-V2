import type { Session } from '@/domain/schemas'
import type { EntityInput } from '@/db/repo'
import { fromLocalInputValue, toLocalInputValue } from '@/lib/format'
import type { Prefs } from '@/lib/prefs'

export interface SessionFormValues {
  clinician: string
  discipline: string | null
  /** datetime-local input value */
  start: string
  position: string | null
  eyeState: string | null
  confounders: string[]
  notes: string
}

/**
 * Defaults for a new session. When a previous session exists its setup is
 * duplicated (the brief's "duplicate last session's setup").
 */
export function newSessionDefaults(last: Session | null, prefs: Prefs, duplicate: boolean): SessionFormValues {
  const clinician = prefs.clinician
  const rememberedDiscipline = clinician ? prefs.disciplineByClinician[clinician] : undefined
  return {
    clinician,
    discipline: rememberedDiscipline ?? (duplicate ? (last?.discipline ?? null) : null),
    start: toLocalInputValue(new Date().toISOString()),
    position: duplicate ? (last?.position ?? null) : null,
    eyeState: null,
    confounders: duplicate ? [...(last?.confounders ?? [])] : [],
    notes: '',
  }
}

export function valuesFromSession(session: Session): SessionFormValues {
  return {
    clinician: session.clinician,
    discipline: session.discipline,
    start: toLocalInputValue(session.start),
    position: session.position,
    eyeState: session.eyeState,
    confounders: [...session.confounders],
    notes: session.notes,
  }
}

/** Converts form values to repository input. Missing required choices are left for the schema to reject. */
export function toSessionInput(values: SessionFormValues): Omit<EntityInput<'sessions'>, 'patientId' | 'status' | 'end'> {
  return {
    clinician: values.clinician.trim().toUpperCase(),
    discipline: values.discipline as Session['discipline'],
    start: fromLocalInputValue(values.start) as string,
    position: values.position as Session['position'],
    eyeState: values.eyeState as Session['eyeState'],
    confounders: values.confounders as Session['confounders'],
    notes: values.notes,
  }
}
