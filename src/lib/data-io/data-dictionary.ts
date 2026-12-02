import { auditEventSchema, ENTITY_SCHEMAS } from '@/domain/schemas'
import {
  COMMAND_RESULTS,
  COMMANDS,
  CONFOUNDERS,
  CUSTOM_COMMAND_ID,
  DISCIPLINES,
  EYE_STATES,
  INJURY_TYPES,
  LATENCIES,
  MODALITIES,
  PHYS_SIGNS,
  POSITIONS,
  RESPONSES,
  SITES,
  STIMULI,
  type Option,
} from '@/domain/vocab'

export interface DictionaryRow {
  table: string
  field: string
  description: string
  allowedValues: string
}

const ids = (list: readonly Option[]) => list.map((o) => `${o.id} (${o.label})`).join('; ')

const COMMON: Record<string, string> = {
  id: 'Unique record id (UUID).',
  createdAt: 'When the record was created (ISO 8601, UTC).',
  updatedAt: 'When the record was last changed (ISO 8601, UTC).',
  deletedAt: 'Set when the record was deleted (soft delete, undoable). Empty for active records. Analyses should exclude rows where this is set.',
  patientId: 'Id of the patient this record belongs to.',
  sessionId: 'Id of the session this record belongs to.',
  t: 'When the trial or observation was recorded (ISO 8601, UTC).',
}

type FieldDoc = [description: string, allowed?: string]

const FIELDS: Record<string, Record<string, FieldDoc>> = {
  patients: {
    code: ['Generated demo code. Never a name or initials.', 'DEMO-XXXX'],
    injury: ['Injury type.', ids(INJURY_TYPES)],
    onsetDate: ['Date of injury onset, if known (YYYY-MM-DD).'],
  },
  sessions: {
    clinician: ['Clinician initials (up to 4 letters).'],
    discipline: ['Discipline of the clinician running the session.', ids(DISCIPLINES)],
    start: ['Session start time.'],
    end: ['Session end time; empty while open.'],
    position: ['Patient position.', ids(POSITIONS)],
    eyeState: ['Baseline eye state at session start (mutually exclusive).', ids(EYE_STATES)],
    confounders: ['Confounders present during the session, pipe-separated in CSV.', ids(CONFOUNDERS)],
    notes: ['Free-text session notes (max 500 characters). No identifiers.'],
    status: ['Whether the session is still open.', 'open; closed'],
  },
  stimulusTrials: {
    stimulus: ['Stimulus presented.', ids(STIMULI)],
    modality: ['Sensory modality, derived from the stimulus.', ids(MODALITIES)],
    site: ['Body or presentation site. Only sites valid for the stimulus are accepted.', ids(SITES)],
    response: ['Observed response.', ids(RESPONSES)],
    responseClass: [
      'Derived from the response for analytics only. Descriptive, not diagnostic. "none" = No response; response rate = trials not "none" ÷ all trials.',
      'none; reflexive; localizing; other',
    ],
    latency: ['Response latency, if recorded.', ids(LATENCIES)],
    salient: ['True if the stimulus was personally familiar or salient.', 'true; false'],
    repeatIdx: ['0 for a first presentation; 1, 2, … for repeats logged with "Same again".'],
  },
  commandTrials: {
    command: ['Command given.', `${ids(COMMANDS)}; ${CUSTOM_COMMAND_ID} (Custom)`],
    customText: ['Wording of a custom command (max 40 characters). Empty for listed commands.'],
    result: [
      'Observed result. Command-following % = correct ÷ (correct + incorrect + no_response); equivocal is excluded and reported separately.',
      ids(COMMAND_RESULTS),
    ],
  },
  physObservations: {
    vitals: ['Vital signs (object). In CSV each is its own column.'],
    'vitals.hr': ['Heart rate, bpm. Hard range 20–300.'],
    'vitals.sbp': ['Systolic BP, mmHg. Hard range 40–300.'],
    'vitals.dbp': ['Diastolic BP, mmHg. Hard range 20–200; must be below SBP.'],
    'vitals.rr': ['Respiratory rate, breaths/min. Hard range 2–80.'],
    'vitals.spo2': ['SpO₂, %. Hard range 50–100.'],
    'vitals.tempC': ['Temperature, °C (entered in °C or °F, stored in °C). Hard range 30–45.'],
    signs: ['Signs observed with stimulation.', ids(PHYS_SIGNS)],
    linkedTrialId: ['Id of the stimulus trial that prompted this observation, if linked.'],
    acceptedWarnings: ['Vitals outside the plausible range that the clinician confirmed.', 'hr; sbp; dbp; rr; spo2; tempC'],
  },
  crsrEntries: {
    administeredAt: ['When the separate CRS-R administration took place.'],
    administeredBy: ['Initials of the person who administered the CRS-R.'],
    auditory: ['Auditory subscale score. Empty = not done.', '0–4'],
    visual: ['Visual subscale score. Empty = not done.', '0–5'],
    motor: ['Motor subscale score. Empty = not done.', '0–6'],
    oromotor: ['Oromotor/verbal subscale score. Empty = not done.', '0–3'],
    communication: ['Communication subscale score. Empty = not done.', '0–2'],
    arousal: ['Arousal subscale score. Empty = not done.', '0–3'],
    total: ['Sum of the six subscales; empty unless all six are present.', '0–23'],
  },
  auditEvents: {
    entity: ['Table the change applied to.'],
    entityId: ['Id of the changed record.'],
    action: ['What happened.', 'create; update; delete; restore; import'],
    before: ['Record before the change (JSON).'],
    after: ['Record after the change (JSON).'],
    t: ['When the change happened.'],
    user: ['Clinician initials set in Settings at the time, if any.'],
  },
}

/** Field names declared by a table's Zod schema. */
export function schemaFields(table: string): string[] {
  const schema = table === 'auditEvents' ? auditEventSchema : ENTITY_SCHEMAS[table as keyof typeof ENTITY_SCHEMAS]
  return Object.keys((schema as unknown as { shape: Record<string, unknown> }).shape)
}

/** One row per field of every table. Throws in tests if a schema field is undocumented. */
export function buildDataDictionary(): DictionaryRow[] {
  const rows: DictionaryRow[] = []
  for (const table of [...Object.keys(ENTITY_SCHEMAS), 'auditEvents']) {
    const docs = FIELDS[table] ?? {}
    const fields = schemaFields(table)
    const extra = Object.keys(docs).filter((f) => f.includes('.'))
    for (const field of [...fields, ...extra]) {
      const doc = docs[field]
      const description = doc?.[0] ?? COMMON[field]
      if (!description) throw new Error(`Data dictionary is missing ${table}.${field}`)
      rows.push({ table, field, description, allowedValues: doc?.[1] ?? '' })
    }
  }
  return rows
}
