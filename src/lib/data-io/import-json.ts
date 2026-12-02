import { ALL_TABLES, db } from '@/db/db'
import {
  APP_ID,
  exportEnvelopeSchema,
  SCHEMA_VERSION,
  type ExportData,
  type ExportEnvelope,
} from '@/domain/schemas'
import { getPrefs } from '@/lib/prefs'

export interface ImportPreview {
  envelope: ExportEnvelope
  counts: Record<keyof ExportData, number>
  /** Records whose id already exists locally and will be overwritten. */
  existing: number
  /** Records that are new to this browser. */
  added: number
}

export type ParseResult = { ok: true; preview: ImportPreview } | { ok: false; errors: string[] }

/**
 * Upgrades older export formats to the current one. Only v1 exists today;
 * add a step here for each future schema version.
 */
function upgrade(raw: Record<string, unknown>): Record<string, unknown> {
  return raw
}

/** Parses and fully validates an export file. Nothing is written. */
export async function parseImport(text: string): Promise<ParseResult> {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['This file is not valid JSON.'] }
  }
  if (typeof raw !== 'object' || raw === null) return { ok: false, errors: ['This file is not a tracker export.'] }
  const obj = raw as Record<string, unknown>
  if (obj.app !== APP_ID) {
    return { ok: false, errors: ['This file was not exported from Neurobehavioral Tracker V2.'] }
  }
  if (typeof obj.schemaVersion === 'number' && obj.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, errors: ['This file comes from a newer version of the app. Reload to update, then try again.'] }
  }

  const result = exportEnvelopeSchema.safeParse(upgrade(obj))
  if (!result.success) {
    const errors = result.error.issues.slice(0, 8).map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`)
    if (result.error.issues.length > 8) errors.push(`…and ${result.error.issues.length - 8} more problems.`)
    return { ok: false, errors }
  }

  const envelope = result.data
  let existing = 0
  let added = 0
  for (const name of ALL_TABLES) {
    const rows = envelope.data[name]
    if (rows.length === 0) continue
    const found = await db[name].bulkGet(rows.map((r) => r.id))
    const hits = found.filter(Boolean).length
    existing += hits
    added += rows.length - hits
  }
  const counts = Object.fromEntries(ALL_TABLES.map((n) => [n, envelope.data[n].length])) as ImportPreview['counts']
  return { ok: true, preview: { envelope, counts, existing, added } }
}

/** Writes a validated import (merge by id) in one transaction. */
export async function applyImport(envelope: ExportEnvelope): Promise<void> {
  await db.transaction('rw', ALL_TABLES.map((n) => db[n]), async () => {
    for (const name of ALL_TABLES) {
      const rows = envelope.data[name]
      // Each table's rows were validated against that table's schema above.
      if (rows.length) await (db[name] as unknown as { bulkPut: (r: unknown[]) => Promise<unknown> }).bulkPut(rows)
    }
    await db.auditEvents.add({
      id: crypto.randomUUID(),
      entity: 'import',
      entityId: '',
      action: 'import',
      before: null,
      after: { exportedAt: envelope.exportedAt, counts: envelope.counts },
      t: new Date().toISOString(),
      user: getPrefs().clinician || null,
    })
  })
}
