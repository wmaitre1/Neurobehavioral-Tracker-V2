import { deriveTrialFields, generatePatientCode } from '@/domain/derive'
import { ENTITY_SCHEMAS, type ExportData, type ExportEnvelope } from '@/domain/schemas'
import {
  COMMANDS,
  CRSR_SUBSCALES,
  crsrTotal,
  RESPONSES,
  sitesForStimulus,

  type CrsrScores,
} from '@/domain/vocab'
import { emptyData, toEnvelope } from './envelope'

/** Small seeded PRNG so the sample patient looks the same every time. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SESSION_COUNT = 8

/** Tactile, thermal, auditory and visual stimuli: the modalities most sessions focus on. */
const SAMPLE_STIMULI = ['light_touch', 'deep_pressure', 'cold', 'voice', 'patient_name', 'familiar_voice', 'face_person', 'moving_target'] as const
const DAY = 86_400_000

/**
 * Builds a fictional patient with 8 sessions over about four weeks whose responses
 * gradually increase, so testers can see the Trends view straight away.
 */
export function buildSamplePatient(existingCodes: ReadonlySet<string>, seed = 42): ExportEnvelope {
  const rand = mulberry32(seed)
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]
  const data: ExportData = emptyData()

  const add = <K extends keyof typeof ENTITY_SCHEMAS>(table: K, record: unknown) => {
    ;(data[table] as unknown[]).push(ENTITY_SCHEMAS[table].parse(record))
  }
  const base = (t: string) => ({ id: crypto.randomUUID(), createdAt: t, updatedAt: t, deletedAt: null })

  const firstSession = Date.now() - (SESSION_COUNT * 3.5 + 1) * DAY
  const patientId = crypto.randomUUID()
  const onset = new Date(firstSession - 14 * DAY).toISOString().slice(0, 10)
  const createdAt = new Date(firstSession).toISOString()
  add('patients', { ...base(createdAt), id: patientId, code: generatePatientCode(existingCodes), injury: 'tbi', onsetDate: onset })

  const responsesBy = (cls: string) => RESPONSES.filter((r) => r.responseClass === cls).map((r) => r.id)
  const reflexive = responsesBy('reflexive')
  const localizing = responsesBy('localizing')
  const commandPool = COMMANDS.filter((c) => ['open_eyes', 'squeeze_hand', 'look_at_me', 'stick_out_tongue'].includes(c.id))

  for (let i = 0; i < SESSION_COUNT; i++) {
    const progress = i / (SESSION_COUNT - 1)
    const startMs = firstSession + i * 3.5 * DAY + 10 * 3_600_000
    const start = new Date(startMs).toISOString()
    const sessionId = crypto.randomUUID()
    const confounders: string[] = []
    if (i < 3) confounders.push('sedating_medication')
    if (i === 2) confounders.push('fever_illness')
    if (i === 5) confounders.push('fatigue', 'poor_sleep')
    confounders.push('tracheostomy')

    let t = startMs
    const tick = () => {
      t += (8 + Math.floor(rand() * 10)) * 1000
      return new Date(t).toISOString()
    }

    // Stimulus trials: a realistic block concentrates on a few modalities.
    for (let n = 0; n < 18; n++) {
      const stimulus = pick(SAMPLE_STIMULI)
      const responded = rand() < 0.25 + 0.5 * progress - (i === 5 ? 0.15 : 0)
      const response = !responded
        ? 'no_response'
        : rand() < 0.15 + 0.55 * progress
          ? pick(localizing)
          : pick(reflexive)
      const when = tick()
      add('stimulusTrials', {
        ...base(when),
        sessionId,
        patientId,
        t: when,
        stimulus,
        site: pick(sitesForStimulus(stimulus)).id,
        response,
        ...deriveTrialFields(stimulus, response),
        latency: responded ? pick(['immediate', 'delayed', 'markedly_delayed'] as const) : null,
        salient: stimulus === 'patient_name' || stimulus === 'familiar_voice',
        repeatIdx: 0,
      })
    }

    // Command trials: two commands, three trials each
    for (const command of [pick(commandPool), pick(commandPool)]) {
      for (let k = 0; k < 3; k++) {
        const r = rand()
        const correctP = 0.05 + 0.6 * progress
        const result = r < correctP ? 'correct' : r < correctP + 0.15 ? 'equivocal' : r < correctP + 0.3 ? 'incorrect' : 'no_response'
        const when = tick()
        add('commandTrials', { ...base(when), sessionId, patientId, t: when, command: command.id, customText: null, result })
      }
    }

    // Two vitals readings
    for (let k = 0; k < 2; k++) {
      const when = tick()
      add('physObservations', {
        ...base(when),
        sessionId,
        patientId,
        t: when,
        vitals: {
          hr: 78 + Math.round(rand() * 20),
          sbp: 112 + Math.round(rand() * 20),
          dbp: 64 + Math.round(rand() * 12),
          rr: 14 + Math.round(rand() * 6),
          spo2: 95 + Math.round(rand() * 4),
          tempC: Math.round((36.6 + rand() * (i === 2 ? 1.8 : 0.6)) * 10) / 10,
        },
        signs: k === 1 && rand() < 0.5 ? ['hr_change'] : [],
        linkedTrialId: null,
        acceptedWarnings: [],
      })
    }

    const end = new Date(t + 60_000).toISOString()
    add('sessions', {
      ...base(start),
      id: sessionId,
      patientId,
      clinician: pick(['AB', 'JS', 'MK']),
      discipline: pick(['OT', 'PT', 'SLP'] as const),
      start,
      end,
      position: pick(['supine', 'hob_elevated', 'sitting'] as const),
      eyeState: i < 2 ? 'closed' : i < 5 ? 'intermittent' : 'spontaneous',
      confounders,
      notes: 'Sample data: fictional patient for testing.',
      status: 'closed',
    })

    // CRS-R on every other session
    if (i % 2 === 1) {
      const level = progress
      const scores = Object.fromEntries(
        CRSR_SUBSCALES.map((s) => [s.key, Math.min(s.max, Math.round(s.max * (0.2 + 0.45 * level) + (rand() - 0.5)))]),
      ) as CrsrScores
      const when = new Date(startMs + 2 * 3_600_000).toISOString()
      add('crsrEntries', { ...base(when), patientId, administeredAt: when, administeredBy: 'NP', ...scores, total: crsrTotal(scores) })
    }
  }

  return toEnvelope(data)
}
