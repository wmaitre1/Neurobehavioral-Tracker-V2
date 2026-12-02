import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'

const alive = <T extends { deletedAt: string | null }>(r: T) => !r.deletedAt

/** All patients, newest first. `undefined` while loading. */
export function usePatients() {
  return useLiveQuery(async () => (await db.patients.orderBy('createdAt').reverse().toArray()).filter(alive), [])
}

export function usePatient(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await db.patients.get(id)) ?? null) : null), [id])
}

/** Sessions for a patient, newest first. */
export function useSessions(patientId: string | undefined) {
  return useLiveQuery(
    async () =>
      patientId
        ? (await db.sessions.where('patientId').equals(patientId).sortBy('start')).filter(alive).reverse()
        : [],
    [patientId],
  )
}

export function useSession(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await db.sessions.get(id)) ?? null) : null), [id])
}

/** Stimulus trials for a session, newest first. */
export function useStimulusTrials(sessionId: string | undefined) {
  return useLiveQuery(
    async () =>
      sessionId ? (await db.stimulusTrials.where('sessionId').equals(sessionId).sortBy('t')).filter(alive).reverse() : [],
    [sessionId],
  )
}

export function useCommandTrials(sessionId: string | undefined) {
  return useLiveQuery(
    async () =>
      sessionId ? (await db.commandTrials.where('sessionId').equals(sessionId).sortBy('t')).filter(alive).reverse() : [],
    [sessionId],
  )
}

export function usePhysObservations(sessionId: string | undefined) {
  return useLiveQuery(
    async () =>
      sessionId
        ? (await db.physObservations.where('sessionId').equals(sessionId).sortBy('t')).filter(alive).reverse()
        : [],
    [sessionId],
  )
}

export function useCrsrEntries(patientId: string | undefined) {
  return useLiveQuery(
    async () =>
      patientId
        ? (await db.crsrEntries.where('patientId').equals(patientId).sortBy('administeredAt')).filter(alive).reverse()
        : [],
    [patientId],
  )
}

/** Everything the Trends view needs for one patient. */
export function usePatientTrendData(patientId: string | undefined) {
  return useLiveQuery(async () => {
    if (!patientId) return null
    const [sessions, stimulusTrials, commandTrials, crsrEntries] = await Promise.all([
      db.sessions.where('patientId').equals(patientId).toArray(),
      db.stimulusTrials.where('patientId').equals(patientId).toArray(),
      db.commandTrials.where('patientId').equals(patientId).toArray(),
      db.crsrEntries.where('patientId').equals(patientId).toArray(),
    ])
    return {
      sessions: sessions.filter(alive),
      stimulusTrials: stimulusTrials.filter(alive),
      commandTrials: commandTrials.filter(alive),
      crsrEntries: crsrEntries.filter(alive),
    }
  }, [patientId])
}

/** How much has been logged in a session, for the tab labels. */
export function useSessionCounts(sessionId: string | undefined) {
  return useLiveQuery(async () => {
    if (!sessionId) return null
    const count = (table: typeof db.stimulusTrials | typeof db.commandTrials | typeof db.physObservations) =>
      (table as typeof db.stimulusTrials).where('sessionId').equals(sessionId).filter((r) => !r.deletedAt).count()
    const [stimuli, commands, vitals] = await Promise.all([
      count(db.stimulusTrials),
      count(db.commandTrials),
      count(db.physObservations),
    ])
    return { stimuli, commands, vitals }
  }, [sessionId])
}

export interface PatientSummary {
  sessionCount: number
  lastSessionAt: string | null
  openSessionId: string | null
}

/** Session counts per patient for the patient list. */
export function usePatientSummaries() {
  return useLiveQuery(async () => {
    const sessions = (await db.sessions.toArray()).filter(alive)
    const map = new Map<string, PatientSummary>()
    for (const s of sessions) {
      const summary = map.get(s.patientId) ?? { sessionCount: 0, lastSessionAt: null, openSessionId: null }
      summary.sessionCount++
      if (!summary.lastSessionAt || s.start > summary.lastSessionAt) summary.lastSessionAt = s.start
      if (s.status === 'open') summary.openSessionId = s.id
      map.set(s.patientId, summary)
    }
    return map
  }, [])
}

/** Trial counts per session for the session list. */
export function useSessionTrialCounts(patientId: string | undefined) {
  return useLiveQuery(async () => {
    const map = new Map<string, { stimulus: number; command: number }>()
    if (!patientId) return map
    const [stim, cmd] = await Promise.all([
      db.stimulusTrials.where('patientId').equals(patientId).toArray(),
      db.commandTrials.where('patientId').equals(patientId).toArray(),
    ])
    for (const t of stim.filter(alive)) {
      const c = map.get(t.sessionId) ?? { stimulus: 0, command: 0 }
      c.stimulus++
      map.set(t.sessionId, c)
    }
    for (const t of cmd.filter(alive)) {
      const c = map.get(t.sessionId) ?? { stimulus: 0, command: 0 }
      c.command++
      map.set(t.sessionId, c)
    }
    return map
  }, [patientId])
}

export interface RecordCounts {
  patients: number
  sessions: number
  trials: number
  total: number
}

export async function countRecords(): Promise<RecordCounts> {
  const [patients, sessions, stim, cmd, phys, crsr] = await Promise.all([
    db.patients.count(),
    db.sessions.count(),
    db.stimulusTrials.count(),
    db.commandTrials.count(),
    db.physObservations.count(),
    db.crsrEntries.count(),
  ])
  return { patients, sessions, trials: stim + cmd, total: patients + sessions + stim + cmd + phys + crsr }
}

export function useRecordCounts() {
  return useLiveQuery(countRecords, [])
}
