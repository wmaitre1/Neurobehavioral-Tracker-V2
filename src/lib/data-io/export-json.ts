import { db } from '@/db/db'
import { APP_ID, SCHEMA_VERSION, type ExportEnvelope } from '@/domain/schemas'
import { dateStamp, downloadText } from '@/lib/download'
import { setPrefs } from '@/lib/prefs'
import { countData, readSnapshot } from './snapshot'

export async function buildExport(patientId?: string): Promise<ExportEnvelope> {
  const data = await readSnapshot(patientId)
  return {
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    scope: patientId ? { patientId } : 'all',
    counts: countData(data),
    data,
  }
}

/** Downloads a JSON export and records the time for the "Last export" indicator. */
export async function downloadJsonExport(patientId?: string): Promise<string> {
  const envelope = await buildExport(patientId)
  let suffix = ''
  if (patientId) {
    const patient = await db.patients.get(patientId)
    suffix = `-${patient?.code ?? 'patient'}`
  }
  const filename = `nbrt-v2-export${suffix}-${dateStamp()}.json`
  downloadText(filename, JSON.stringify(envelope, null, 2), 'application/json')
  setPrefs({ lastExportAt: envelope.exportedAt })
  return filename
}
