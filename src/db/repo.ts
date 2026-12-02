import type { Table } from 'dexie'
import {
  ENTITY_SCHEMAS,
  type AuditEvent,
  type CommandTrial,
  type CrsrEntry,
  type EntityName,
  type ManagedFields,
  type Patient,
  type PhysObservation,
  type Session,
  type StimulusTrial,
} from '@/domain/schemas'
import { getPrefs } from '@/lib/prefs'
import { db } from './db'
import { ValidationError } from './validation-error'

export interface EntityMap {
  patients: Patient
  sessions: Session
  stimulusTrials: StimulusTrial
  commandTrials: CommandTrial
  physObservations: PhysObservation
  crsrEntries: CrsrEntry
}

export type EntityInput<E extends EntityName> = Omit<EntityMap[E], ManagedFields>

const now = () => new Date().toISOString()

function table<E extends EntityName>(entity: E): Table<EntityMap[E], string> {
  return db[entity] as unknown as Table<EntityMap[E], string>
}

function validate<E extends EntityName>(entity: E, record: unknown): EntityMap[E] {
  const result = ENTITY_SCHEMAS[entity].safeParse(record)
  if (!result.success) throw ValidationError.fromZod(result.error)
  return result.data as EntityMap[E]
}

function audit(
  entity: AuditEvent['entity'],
  entityId: string,
  action: AuditEvent['action'],
  before: unknown,
  after: unknown,
): Promise<string> {
  return db.auditEvents.add({
    id: crypto.randomUUID(),
    entity,
    entityId,
    action,
    before: before ?? null,
    after: after ?? null,
    t: now(),
    user: getPrefs().clinician || null,
  })
}

/** Validates and stores a new record, writing an audit event in the same transaction. */
export async function createRecord<E extends EntityName>(entity: E, input: EntityInput<E>): Promise<EntityMap[E]> {
  const t = now()
  const record = validate(entity, { ...input, id: crypto.randomUUID(), createdAt: t, updatedAt: t, deletedAt: null })
  await db.transaction('rw', table(entity), db.auditEvents, async () => {
    await table(entity).add(record)
    await audit(entity, record.id, 'create', null, record)
  })
  return record
}

/** Validates and applies a partial change. */
export async function updateRecord<E extends EntityName>(
  entity: E,
  id: string,
  patch: Partial<EntityInput<E>>,
): Promise<EntityMap[E]> {
  return db.transaction('rw', table(entity), db.auditEvents, async () => {
    const before = await table(entity).get(id)
    if (!before) throw new Error(`${entity} ${id} not found`)
    const after = validate(entity, { ...before, ...patch, updatedAt: now() })
    await table(entity).put(after)
    await audit(entity, id, 'update', before, after)
    return after
  })
}

async function setDeleted<E extends EntityName>(entity: E, id: string, deleted: boolean): Promise<void> {
  await db.transaction('rw', table(entity), db.auditEvents, async () => {
    const before = await table(entity).get(id)
    if (!before) return
    const t = now()
    const after = { ...before, deletedAt: deleted ? t : null, updatedAt: t }
    await table(entity).put(after)
    await audit(entity, id, deleted ? 'delete' : 'restore', before, after)
  })
}

/** Hides a record. Reversible with restoreRecord (used by Undo). */
export const softDeleteRecord = <E extends EntityName>(entity: E, id: string) => setDeleted(entity, id, true)
export const restoreRecord = <E extends EntityName>(entity: E, id: string) => setDeleted(entity, id, false)

/**
 * Permanently removes a patient and everything recorded for them, including their
 * audit history. Leaves a single audit row saying a patient was deleted (no content).
 */
export async function deletePatientCascade(patientId: string): Promise<void> {
  const tables = [
    db.patients,
    db.sessions,
    db.stimulusTrials,
    db.commandTrials,
    db.physObservations,
    db.crsrEntries,
    db.auditEvents,
  ]
  await db.transaction('rw', tables, async () => {
    const ids = new Set<string>([patientId])
    for (const t of [db.sessions, db.stimulusTrials, db.commandTrials, db.physObservations, db.crsrEntries]) {
      const keys = await t.where('patientId').equals(patientId).primaryKeys()
      keys.forEach((k) => ids.add(k as string))
      await t.bulkDelete(keys)
    }
    await db.patients.delete(patientId)
    await db.auditEvents.where('entityId').anyOf([...ids]).delete()
    await audit('patients', patientId, 'delete', null, null)
  })
}
