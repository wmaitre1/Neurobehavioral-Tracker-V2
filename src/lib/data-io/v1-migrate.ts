import { deriveTrialFields, generatePatientCode } from '@/domain/derive'
import { ENTITY_SCHEMAS, type ExportData, type ExportEnvelope } from '@/domain/schemas'
import {
  COMMANDS,
  CONFOUNDERS,
  CRSR_SUBSCALES,
  crsrTotal,
  CUSTOM_COMMAND_ID,
  DISCIPLINES,
  EYE_STATES,
  INJURY_TYPES,
  LATENCIES,
  PHYS_SIGNS,
  POSITIONS,
  RESPONSES,
  SITES,
  STIMULI,
  type CrsrScores,
  type Option,
} from '@/domain/vocab'
import { emptyData, toEnvelope } from './envelope'

/** V1 kept everything under this single localStorage key on the same origin. */
export const V1_KEY = 'nbrt_v1'

interface V1Session { id?: string; pt?: string; clin?: string; disc?: string; dt?: string; inj?: string; pos?: string; conf?: string[]; notes?: string }
interface V1Stimulus { session?: string; time?: string; type?: string; site?: string; response?: string; lat?: string; familiar?: boolean }
interface V1Command { session?: string; time?: string; command?: string; result?: string }
interface V1Phys { session?: string; time?: string; hr?: string; sbp?: string; dbp?: string; rr?: string; spo2?: string; temp?: string; obs?: string[] }
interface V1Crsr { session?: string; time?: string; vals?: number[] }
interface V1Data { sessions?: V1Session[]; stimuli?: V1Stimulus[]; commands?: V1Command[]; phys?: V1Phys[]; crsr?: V1Crsr[] }

export function readV1(): V1Data | null {
  try {
    const raw = localStorage.getItem(V1_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as V1Data
    const total = (parsed.sessions?.length ?? 0) + (parsed.stimuli?.length ?? 0) + (parsed.commands?.length ?? 0)
    return total > 0 ? parsed : null
  } catch {
    return null
  }
}

const norm = (s: string | undefined) => (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

function byLabel(list: readonly Option[]): (label: string | undefined) => string | null {
  const map = new Map(list.map((o) => [norm(o.label), o.id]))
  return (label) => map.get(norm(label)) ?? null
}

const stimulusId = byLabel(STIMULI)
const siteId = byLabel(SITES)
const responseId = byLabel(RESPONSES)
const latencyId = byLabel(LATENCIES)
const commandId = byLabel(COMMANDS)
const confounderId = byLabel(CONFOUNDERS)
const eyeStateId = byLabel(EYE_STATES)
const positionId = byLabel(POSITIONS)
const injuryId = byLabel(INJURY_TYPES)
const disciplineId = byLabel(DISCIPLINES)
const signId = byLabel([...PHYS_SIGNS, { id: 'agitation', label: 'Agitation/restlessness' }])

const RESULT_IDS: Record<string, string> = { correct: 'correct', incorrect: 'incorrect', noresponse: 'no_response', equivocal: 'equivocal' }

function toIso(value: string | undefined, fallback: string): string {
  const time = value ? Date.parse(value) : NaN
  return Number.isNaN(time) ? fallback : new Date(time).toISOString()
}

function num(value: string | undefined): number | null {
  if (value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export interface V1MigrationResult {
  envelope: ExportEnvelope
  /** Plain-language notes on V1 records that were skipped or adjusted. */
  issues: string[]
}

/**
 * Converts V1 data to V2 records. V1 patient initials are dropped and replaced
 * with generated demo codes. Records that fail V2 validation are skipped and listed.
 */
export function migrateV1(v1: V1Data): V1MigrationResult {
  const data: ExportData = emptyData()
  const issues: string[] = []
  const now = new Date().toISOString()
  const base = (t: string) => ({ id: crypto.randomUUID(), createdAt: t, updatedAt: t, deletedAt: null })

  const keep = <K extends keyof typeof ENTITY_SCHEMAS>(table: K, record: unknown, what: string): boolean => {
    const result = ENTITY_SCHEMAS[table].safeParse(record)
    if (result.success) {
      ;(data[table] as unknown[]).push(result.data)
      return true
    }
    issues.push(`${what}: ${result.error.issues[0]?.message ?? 'invalid'}. Skipped.`)
    return false
  }

  // One V2 patient per distinct V1 "patient initials" value. The initials themselves are not kept.
  const patientByInitials = new Map<string, string>()
  const sessionMap = new Map<string, { sessionId: string; patientId: string; clinician: string }>()
  const codes = new Set<string>()

  for (const [index, s] of (v1.sessions ?? []).entries()) {
    const initials = (s.pt ?? '').trim().toUpperCase() || 'UNKNOWN'
    let patientId = patientByInitials.get(initials)
    if (!patientId) {
      const code = generatePatientCode(codes)
      codes.add(code)
      const t = toIso(s.dt, now)
      const patient = { ...base(t), code, injury: injuryId(s.inj) ?? 'other_abi', onsetDate: null }
      if (keep('patients', patient, `V1 patient ${index + 1}`)) {
        patientId = patient.id
        patientByInitials.set(initials, patientId)
      } else continue
    }

    const conf = s.conf ?? []
    const eyeStates = conf.map(eyeStateId).filter(Boolean) as string[]
    if (eyeStates.length > 1) issues.push(`V1 session ${index + 1}: more than one eye state was selected; kept "${eyeStates[0]}".`)
    const clinician = (s.clin ?? '').replace(/[^A-Za-z]/g, '').slice(0, 4)
    const start = toIso(s.dt, now)
    const session = {
      ...base(start),
      patientId,
      clinician,
      discipline: disciplineId(s.disc) ?? 'OT',
      start,
      end: null,
      position: positionId(s.pos) ?? 'supine',
      eyeState: eyeStates[0] ?? null,
      confounders: [...new Set(conf.map(confounderId).filter(Boolean))],
      notes: (s.notes ?? '').slice(0, 500),
      status: 'closed',
    }
    if (keep('sessions', session, `V1 session ${index + 1}`) && s.id) {
      sessionMap.set(s.id, { sessionId: session.id, patientId, clinician })
    }
  }

  const fallback = [...sessionMap.values()].at(-1)
  const sessionFor = (id: string | undefined) => (id ? sessionMap.get(id) : undefined) ?? fallback

  for (const [index, x] of (v1.stimuli ?? []).entries()) {
    const owner = sessionFor(x.session)
    const stim = stimulusId(x.type)
    const resp = responseId(x.response)
    const label = `V1 stimulus trial ${index + 1} (${x.type ?? '?'} · ${x.site ?? '?'} · ${x.response ?? '?'})`
    if (!owner || !stim || !resp) {
      issues.push(`${label}: no matching session or vocabulary. Skipped.`)
      continue
    }
    const t = toIso(x.time, now)
    keep('stimulusTrials', {
      ...base(t),
      sessionId: owner.sessionId,
      patientId: owner.patientId,
      t,
      stimulus: stim,
      site: siteId(x.site) ?? x.site,
      response: resp,
      ...deriveTrialFields(stim, resp),
      latency: latencyId(x.lat),
      salient: Boolean(x.familiar),
      repeatIdx: 0,
    }, label)
  }

  for (const [index, x] of (v1.commands ?? []).entries()) {
    const owner = sessionFor(x.session)
    const label = `V1 command trial ${index + 1} (${x.command ?? '?'})`
    if (!owner) {
      issues.push(`${label}: no matching session. Skipped.`)
      continue
    }
    const isCustom = norm(x.command) === 'custom'
    const t = toIso(x.time, now)
    keep('commandTrials', {
      ...base(t),
      sessionId: owner.sessionId,
      patientId: owner.patientId,
      t,
      command: isCustom ? CUSTOM_COMMAND_ID : commandId(x.command) ?? x.command,
      customText: isCustom ? 'Unspecified (from V1)' : null,
      result: RESULT_IDS[norm(x.result)] ?? x.result,
    }, label)
  }

  for (const [index, x] of (v1.phys ?? []).entries()) {
    const owner = sessionFor(x.session)
    const label = `V1 physiology reading ${index + 1}`
    if (!owner) {
      issues.push(`${label}: no matching session. Skipped.`)
      continue
    }
    const t = toIso(x.time, now)
    let tempC = num(x.temp)
    if (tempC !== null && tempC > 50) tempC = Math.round(((tempC - 32) * 5) / 9 * 10) / 10
    keep('physObservations', {
      ...base(t),
      sessionId: owner.sessionId,
      patientId: owner.patientId,
      t,
      vitals: { hr: num(x.hr), sbp: num(x.sbp), dbp: num(x.dbp), rr: num(x.rr), spo2: num(x.spo2), tempC },
      signs: [...new Set((x.obs ?? []).map(signId).filter(Boolean))],
      linkedTrialId: null,
      acceptedWarnings: ['hr', 'sbp', 'dbp', 'rr', 'spo2', 'tempC'],
    }, label)
  }

  for (const [index, x] of (v1.crsr ?? []).entries()) {
    const owner = sessionFor(x.session)
    const label = `V1 CRS-R entry ${index + 1}`
    if (!owner || !Array.isArray(x.vals) || x.vals.length !== 6) {
      issues.push(`${label}: missing session or scores. Skipped.`)
      continue
    }
    const scores = Object.fromEntries(CRSR_SUBSCALES.map((s, i) => [s.key, x.vals![i]])) as CrsrScores
    const t = toIso(x.time, now)
    keep('crsrEntries', {
      ...base(t),
      patientId: owner.patientId,
      administeredAt: t,
      administeredBy: owner.clinician || 'V1',
      ...scores,
      total: crsrTotal(scores),
    }, label)
  }

  if ((v1.crsr ?? []).length > 0) {
    issues.push('V1 saved blank CRS-R subscales as 0, so imported zeros may mean "not done".')
  }
  return { envelope: toEnvelope(data), issues }
}
