import { db } from '@/db/db'
import { applyImport } from '@/lib/data-io/import-json'
import { buildSamplePatient } from '@/lib/data-io/sample-data'

/** Adds the fictional sample patient and returns its id. */
export async function loadSamplePatient(): Promise<string> {
  const codes = new Set((await db.patients.toArray()).map((p) => p.code))
  const envelope = buildSamplePatient(codes, Date.now() % 100_000)
  await applyImport(envelope)
  return envelope.data.patients[0].id
}
