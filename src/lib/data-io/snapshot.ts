import { db } from '@/db/db'
import type { ExportData } from '@/domain/schemas'

/** Reads every table, optionally limited to one patient. Includes soft-deleted rows. */
export async function readSnapshot(patientId?: string): Promise<ExportData> {
  if (!patientId) {
    const [patients, sessions, stimulusTrials, commandTrials, physObservations, crsrEntries, auditEvents] =
      await Promise.all([
        db.patients.toArray(),
        db.sessions.toArray(),
        db.stimulusTrials.toArray(),
        db.commandTrials.toArray(),
        db.physObservations.toArray(),
        db.crsrEntries.toArray(),
        db.auditEvents.toArray(),
      ])
    return { patients, sessions, stimulusTrials, commandTrials, physObservations, crsrEntries, auditEvents }
  }

  const patient = await db.patients.get(patientId)
  const [sessions, stimulusTrials, commandTrials, physObservations, crsrEntries] = await Promise.all([
    db.sessions.where('patientId').equals(patientId).toArray(),
    db.stimulusTrials.where('patientId').equals(patientId).toArray(),
    db.commandTrials.where('patientId').equals(patientId).toArray(),
    db.physObservations.where('patientId').equals(patientId).toArray(),
    db.crsrEntries.where('patientId').equals(patientId).toArray(),
  ])
  const ids = new Set<string>([patientId, ...[sessions, stimulusTrials, commandTrials, physObservations, crsrEntries].flat().map((r) => r.id)])
  const auditEvents = (await db.auditEvents.toArray()).filter((e) => ids.has(e.entityId))
  return {
    patients: patient ? [patient] : [],
    sessions,
    stimulusTrials,
    commandTrials,
    physObservations,
    crsrEntries,
    auditEvents,
  }
}

export function countData(data: ExportData): Record<keyof ExportData, number> {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])) as Record<keyof ExportData, number>
}
