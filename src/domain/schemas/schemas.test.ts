import { describe, expect, it } from 'vitest'
import { base } from '@/test/factories'
import { CRSR_SUBSCALES, crsrTotal, type CrsrScores } from '../vocab'
import {
  commandTrialSchema,
  crsrEntrySchema,
  patientSchema,
  physObservationSchema,
  sessionSchema,
  stimulusTrialSchema,
} from './index'

const crsr = (scores: Partial<CrsrScores>, total?: number | null) => {
  const full = { auditory: null, visual: null, motor: null, oromotor: null, communication: null, arousal: null, ...scores }
  return { ...base(), patientId: 'p', administeredAt: '2026-12-01T10:00:00.000Z', administeredBy: 'AB', ...full, total: total === undefined ? crsrTotal(full) : total }
}

describe('CRS-R entry (V1 issue #1)', () => {
  it.each(CRSR_SUBSCALES.map((s) => [s.key, s.max] as const))('accepts %s at its max (%i)', (key, max) => {
    expect(crsrEntrySchema.safeParse(crsr({ [key]: max })).success).toBe(true)
  })

  it.each(CRSR_SUBSCALES.map((s) => [s.key, s.max] as const))('rejects %s at max + 1', (key, max) => {
    expect(crsrEntrySchema.safeParse(crsr({ [key]: max + 1 })).success).toBe(false)
  })

  it('rejects the V1 bug: auditory 99', () => {
    expect(crsrEntrySchema.safeParse(crsr({ auditory: 99 })).success).toBe(false)
  })

  it('treats blank as "not done": no total unless all six are present', () => {
    expect(crsrTotal({ auditory: 2, visual: null, motor: 1, oromotor: 0, communication: 0, arousal: 1 })).toBeNull()
    expect(crsrEntrySchema.safeParse(crsr({ auditory: 2 })).success).toBe(true)
  })

  it('computes 23 for all maxima and rejects a mismatched total', () => {
    const all = { auditory: 4, visual: 5, motor: 6, oromotor: 3, communication: 2, arousal: 3 }
    expect(crsrEntrySchema.parse(crsr(all)).total).toBe(23)
    expect(crsrEntrySchema.safeParse(crsr(all, 22)).success).toBe(false)
  })

  it('rejects an entry with no scores at all', () => {
    expect(crsrEntrySchema.safeParse(crsr({})).success).toBe(false)
  })
})

describe('stimulus trial (V1 issue #6)', () => {
  const trial = (stimulus: string, site: string, modality: string, response = 'no_response', responseClass = 'none') => ({
    ...base(),
    sessionId: 's',
    patientId: 'p',
    t: '2026-12-01T10:00:00.000Z',
    stimulus,
    modality,
    site,
    response,
    responseClass,
    latency: null,
    salient: false,
    repeatIdx: 0,
  })

  it('accepts Cold on RUE', () => {
    expect(stimulusTrialSchema.safeParse(trial('cold', 'rue', 'thermal')).success).toBe(true)
  })
  it('rejects Voice on RUE (auditory stimuli need an ear site)', () => {
    expect(stimulusTrialSchema.safeParse(trial('voice', 'rue', 'auditory')).success).toBe(false)
  })
  it('rejects Olfactory on LLE', () => {
    expect(stimulusTrialSchema.safeParse(trial('olfactory', 'lle', 'olfactory')).success).toBe(false)
  })
  it('rejects a modality that does not match the stimulus', () => {
    expect(stimulusTrialSchema.safeParse(trial('cold', 'rue', 'tactile')).success).toBe(false)
  })
  it('rejects a response class that does not match the response', () => {
    expect(stimulusTrialSchema.safeParse(trial('cold', 'rue', 'thermal', 'withdrawal', 'none')).success).toBe(false)
  })
})

describe('command trial (V1 issue #9)', () => {
  const cmd = (command: string, customText: string | null) => ({
    ...base(),
    sessionId: 's',
    patientId: 'p',
    t: '2026-12-01T10:00:00.000Z',
    command,
    customText,
    result: 'correct',
  })
  it('requires text for a custom command', () => {
    expect(commandTrialSchema.safeParse(cmd('custom', null)).success).toBe(false)
    expect(commandTrialSchema.safeParse(cmd('custom', 'Wave goodbye')).success).toBe(true)
  })
  it('rejects custom text on a listed command', () => {
    expect(commandTrialSchema.safeParse(cmd('squeeze_hand', 'x')).success).toBe(false)
  })
})

describe('vitals (V1 issue #10)', () => {
  const obs = (vitals: Record<string, number | null>) => ({
    ...base(),
    sessionId: 's',
    patientId: 'p',
    t: '2026-12-01T10:00:00.000Z',
    vitals: { hr: null, sbp: null, dbp: null, rr: null, spo2: null, tempC: null, ...vitals },
    signs: [],
    linkedTrialId: null,
    acceptedWarnings: [],
  })
  it('blocks impossible values', () => {
    expect(physObservationSchema.safeParse(obs({ spo2: 101 })).success).toBe(false)
    expect(physObservationSchema.safeParse(obs({ hr: 400 })).success).toBe(false)
  })
  it('requires DBP below SBP', () => {
    expect(physObservationSchema.safeParse(obs({ sbp: 80, dbp: 90 })).success).toBe(false)
    expect(physObservationSchema.safeParse(obs({ sbp: 120, dbp: 80 })).success).toBe(true)
  })
  it('rejects an empty reading', () => {
    expect(physObservationSchema.safeParse(obs({})).success).toBe(false)
  })
})

describe('session and patient', () => {
  it('only allows one eye state (V1 issue #8)', () => {
    const s = { ...base(), patientId: 'p', clinician: 'AB', discipline: 'OT', start: '2026-12-01T10:00:00.000Z', end: null, position: 'supine', eyeState: 'closed', confounders: [], notes: '', status: 'open' }
    expect(sessionSchema.safeParse(s).success).toBe(true)
    expect(sessionSchema.safeParse({ ...s, eyeState: ['closed', 'spontaneous'] }).success).toBe(false)
  })
  it('rejects an end time before the start', () => {
    const s = { ...base(), patientId: 'p', clinician: '', discipline: 'PT', start: '2026-12-01T10:00:00.000Z', end: '2026-12-01T09:00:00.000Z', position: 'supine', eyeState: null, confounders: [], notes: '', status: 'closed' }
    expect(sessionSchema.safeParse(s).success).toBe(false)
  })
  it('only accepts generated demo codes, never names or initials', () => {
    const p = { ...base(), injury: 'tbi', onsetDate: null }
    expect(patientSchema.safeParse({ ...p, code: 'DEMO-7F3K' }).success).toBe(true)
    expect(patientSchema.safeParse({ ...p, code: 'JD' }).success).toBe(false)
    expect(patientSchema.safeParse({ ...p, code: 'John Doe' }).success).toBe(false)
  })
})
