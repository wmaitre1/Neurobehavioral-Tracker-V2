import Dexie, { type EntityTable } from 'dexie'
import type {
  AuditEvent,
  CommandTrial,
  CrsrEntry,
  Patient,
  PhysObservation,
  Session,
  StimulusTrial,
} from '@/domain/schemas'

/**
 * The database name is namespaced because GitHub Pages serves every project on
 * <account>.github.io from one origin. Never use origin-wide clears.
 */
export const DB_NAME = 'nbrt-v2'

export class TrackerDB extends Dexie {
  patients!: EntityTable<Patient, 'id'>
  sessions!: EntityTable<Session, 'id'>
  stimulusTrials!: EntityTable<StimulusTrial, 'id'>
  commandTrials!: EntityTable<CommandTrial, 'id'>
  physObservations!: EntityTable<PhysObservation, 'id'>
  crsrEntries!: EntityTable<CrsrEntry, 'id'>
  auditEvents!: EntityTable<AuditEvent, 'id'>

  constructor(name = DB_NAME) {
    super(name)
    this.version(1).stores({
      patients: 'id, code, createdAt',
      sessions: 'id, patientId, start',
      stimulusTrials: 'id, sessionId, patientId, t',
      commandTrials: 'id, sessionId, patientId, t',
      physObservations: 'id, sessionId, patientId, t',
      crsrEntries: 'id, patientId, administeredAt',
      auditEvents: 'id, entityId, t',
    })
  }
}

export const db = new TrackerDB()

export const ALL_TABLES = [
  'patients',
  'sessions',
  'stimulusTrials',
  'commandTrials',
  'physObservations',
  'crsrEntries',
  'auditEvents',
] as const
