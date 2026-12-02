import { APP_ID, SCHEMA_VERSION, type ExportData, type ExportEnvelope } from '@/domain/schemas'
import { countData } from './snapshot'

export function emptyData(): ExportData {
  return {
    patients: [],
    sessions: [],
    stimulusTrials: [],
    commandTrials: [],
    physObservations: [],
    crsrEntries: [],
    auditEvents: [],
  }
}

/** Wraps generated or migrated records so they go through the normal import path. */
export function toEnvelope(data: ExportData): ExportEnvelope {
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    scope: 'all',
    counts: countData(data),
    data,
  }
}
